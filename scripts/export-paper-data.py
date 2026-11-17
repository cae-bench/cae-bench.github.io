#!/usr/bin/env python3
"""Export verified paper results for the static CAE Benchmark Pages site.

Reads frozen manuscript JSON only. Does not call benchmark/provider APIs.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
import subprocess
from collections import Counter
from pathlib import Path
from statistics import mean

WORKSPACE = Path(__file__).resolve().parents[2]
DEFAULT_SOURCE = WORKSPACE / "CAE-Benchmark-paper"
DEFAULT_TARGET = Path(__file__).resolve().parents[1]
STATUS = {
    "Full score": "full",
    "Partial score": "partial",
    "Scoring rejection": "rejected",
    "Output failure": "output",
    "Execution failure": "execution",
}
STATUS_CLASS = {
    "accepted": "Full score",
    "partial_score": "Partial score",
    "partial_credit": "Partial score",
    "wrong_answer": "Scoring rejection",
    "invalid_output": "Output failure",
    "missing_output": "Output failure",
    "invalid_output_file": "Output failure",
    "runtime_error": "Execution failure",
    "timeout": "Execution failure",
    "memory_limit": "Execution failure",
    "missing_submission": "Execution failure",
    "invalid_submission": "Execution failure",
}


def read_json(path: Path):
    raw = path.read_bytes()
    return json.loads(raw), hashlib.sha256(raw).hexdigest()


def average(values):
    values = list(values)
    return mean(values) if values else None


def group_mean(records, tasks, key):
    return average(records[t][key] for t in tasks if t in records and records[t][key] is not None)


def outcome_counts(task_records, task_ids=None, public_full_only=False, heldout_only=False):
    counts = Counter({key: 0 for key in (*STATUS.values(), "total")})
    for task, record in task_records.items():
        if task_ids is not None and task not in task_ids:
            continue
        cases = record["case_results"]
        if public_full_only and not all(c["score"] == 1 for c in cases if c["public"]):
            continue
        for case in cases:
            if heldout_only and case["public"]:
                continue
            status = case.get("status_class") or STATUS_CLASS.get(case["status"])
            if status not in STATUS:
                raise ValueError(f"Unmapped outcome status {case.get('status')!r} in {task}")
            counts[STATUS[status]] += 1
            counts["total"] += 1
    return counts


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--source-root", type=Path, default=DEFAULT_SOURCE)
    parser.add_argument("--target-root", type=Path, default=DEFAULT_TARGET)
    args = parser.parse_args()
    source, target = args.source_root.resolve(), args.target_root.resolve()
    result_path = source / "figures/data/experiment_results.json"
    heldout_path = source / "supplement/heldout_losses.json"
    refs_path = source / "supplement/reference_records.json"
    renderer_path = source / "scripts/render_experiment_results.py"
    heldout_script_path = source / "scripts/analyze_heldout_losses.py"
    data, data_hash = read_json(result_path)
    heldout, heldout_hash = read_json(heldout_path)
    reference, _ = read_json(refs_path)
    configs = data["configs"]
    task_results = data["task_results"]
    representative_ids = data["representative_case_ids"]
    all_config_ids = data["reported_case_ids"]
    conversion = data["currency_conversion"]["usd_per_cny"]

    # Use the same task/case identity across configurations and fail on drift.
    baseline_id = representative_ids[0]
    baseline = task_results[baseline_id]
    task_ids = sorted(baseline)
    task_meta = {t["task"]: t for t in reference["tasks"]}
    missing_meta = set(task_ids) - task_meta.keys()
    if missing_meta:
        raise ValueError(f"Missing reference metadata for tasks: {sorted(missing_meta)}")
    task_rows = []
    task_families = {}
    for task in task_ids:
        record = baseline[task]
        cases = record["case_results"]
        task_families[task] = record["family"]
        canonical = sorted((c["case"], c["public"]) for c in cases)
        for cid in all_config_ids:
            other = task_results[cid].get(task)
            if other and (other["family"] != record["family"] or sorted((c["case"], c["public"]) for c in other["case_results"]) != canonical):
                raise ValueError(f"Task/case identity mismatch for {cid}/{task}")
        meta = task_meta[task]
        task_rows.append({
            "slug": task,
            "title": meta["title"],
            "family": record["family"],
            "cases": len(cases),
            "publicCases": sum(c["public"] for c in cases),
            "heldoutCases": sum(not c["public"] for c in cases),
        })
    groups = {
        "varying": [t for t in task_ids if task_families[t] in ("pde", "flow")],
        "pde": [t for t in task_ids if task_families[t] == "pde"],
        "flow": [t for t in task_ids if task_families[t] == "flow"],
        "fixed": [t for t in task_ids if task_families[t] == "fixed"],
        "overall": task_ids,
    }
    if [len(groups[k]) for k in ("pde", "flow", "fixed")] != [13, 43, 24]:
        raise ValueError(f"Unexpected task family counts: { {k: len(v) for k, v in groups.items()} }")

    heldout_rows = {row["case"]: row for row in heldout["rows"]}
    reps, configurations, flat_task_rows = [], [], []
    report_count = 0
    total_outcomes_by_config = {}
    for cid in all_config_ids:
        cfg = configs[cid]
        records = task_results[cid]
        present = [t for t in task_ids if t in records]
        report_count += len(present)
        currency_factor = conversion if cfg.get("native_currency") == "CNY" or cfg.get("provider") == "deepseek" else 1.0
        scores = {name: group_mean(records, ts, "reward") for name, ts in groups.items()}
        costs = {
            name: group_mean(records, [t for t in ts if t in records], "recorded_api_cost")
            for name, ts in groups.items()
        }
        costs = {name: (value * currency_factor if value is not None else None) for name, value in costs.items()}
        paired = [t for t in groups["varying"] if t in records and records[t]["public_cases"] and records[t]["hidden_cases"]]
        public_score = average(records[t]["public_reward"] for t in paired)
        heldout_score = average(records[t]["hidden_reward"] for t in paired)
        full_public_tasks = [
            t for t in paired
            if all(c["score"] == 1 for c in records[t]["case_results"] if c["public"])
        ]
        full_subset_outcomes = outcome_counts(records, full_public_tasks, heldout_only=True)
        all_outcomes = outcome_counts(records)
        total_outcomes_by_config[cid] = all_outcomes
        hrow = heldout_rows.get(cid)
        conditional = hrow["heldout_mean_on_public_full_tasks"] if hrow else None
        obj = {
            "id": cid,
            "model": cfg.get("display_name", cfg["model"]),
            "modelId": cfg["model"],
            "effort": cfg["effort"],
            "provider": cfg.get("provider", "openai"),
            "coverage": len(present) / len(task_ids),
            "scores": scores,
            "costs": costs,
            "publicScore": public_score,
            "heldoutScore": heldout_score,
            "fullPublicTasks": full_public_tasks,
            "conditionalHeldoutScore": conditional,
            "outcomes": all_outcomes,
            "conditionalOutcomes": full_subset_outcomes,
        }
        configurations.append(obj)
        if cid in representative_ids:
            reps.append(obj)
        for task in task_ids:
            record = records.get(task)
            if record is None:
                flat_task_rows.append({"configuration": cid, "task": task, "score": None, "cost": None, "publicScore": None, "heldoutScore": None, "submitted": False, "reported": False})
            else:
                factor = currency_factor
                flat_task_rows.append({
                    "configuration": cid,
                    "task": task,
                    "score": record["reward"],
                    "cost": record["recorded_api_cost"] * factor if record["recorded_api_cost"] is not None else None,
                    "publicScore": record["public_reward"],
                    "heldoutScore": record["hidden_reward"],
                    "submitted": any(c["status"] != "missing_submission" for c in record["case_results"]),
                    "reported": True,
                })

    source_files = []
    for path in (renderer_path, heldout_script_path, result_path, heldout_path, refs_path):
        source_files.append({"path": path.relative_to(source).as_posix(), "sha256": hashlib.sha256(path.read_bytes()).hexdigest()})
    paper_source_commit = subprocess.run(
        ["git", "-C", str(source), "rev-parse", "HEAD"],
        check=True,
        capture_output=True,
        text=True,
    ).stdout.strip()
    baseline_case_count = sum(row["cases"] for row in task_rows)
    metadata = {
        "title": "CAE-Bench: Benchmarking AI Agents for Reusable CAE Solver Development",
        "arxivId": "2611.21273",
        "release": "RC7",
        "scoreScale": "0-1",
        "sourceUpdatedAt": data["source_updated_at"],
        "sourceCommit": reference["source_commit"],
        "paperSourceCommit": paper_source_commit,
        "reportCount": report_count,
        "modelCount": len({configs[cid]["model"] for cid in all_config_ids}),
        "configurationCount": len(all_config_ids),
        "computationalTasks": len(task_ids),
        "infrastructureTasks": reference["counts"]["task_families"]["infrastructure"],
        "caseCount": baseline_case_count,
        "publicCases": sum(row["publicCases"] for row in task_rows),
        "heldoutCases": sum(row["heldoutCases"] for row in task_rows),
        "snapshotReleaseId": data["release_id"],
        "referenceCounts": reference["counts"],
        "sourceFigures": ["figures/reasoning_effort.pdf", "figures/heldout_reliability.pdf", "figures/reward_cost.pdf"],
        "sourceFiles": source_files,
        "sha256": data_hash,
    }
    payload = {
        "metadata": metadata,
        "representatives": reps,
        "configurations": configurations,
        "tasks": task_rows,
        "taskResults": flat_task_rows,
    }
    out_dir = target / "public/data"
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "benchmark.json").write_text(json.dumps(payload, ensure_ascii=False, indent=2, allow_nan=False) + "\n", encoding="utf-8")
    model_fields = ["id", "model", "modelId", "effort", "provider", "coverage", "scoreVarying", "scorePde", "scoreFlow", "scoreFixed", "scoreOverall", "costVarying", "costFixed", "costOverall", "publicScore", "heldoutScore", "conditionalHeldoutScore", "fullPublicTasks", "full", "partial", "rejected", "output", "execution", "total", "conditionalFull", "conditionalPartial", "conditionalRejected", "conditionalOutput", "conditionalExecution", "conditionalTotal"]
    with (out_dir / "model-results.csv").open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=model_fields)
        writer.writeheader()
        for obj in configurations:
            row = {"id": obj["id"], "model": obj["model"], "modelId": obj["modelId"], "effort": obj["effort"], "provider": obj["provider"], "coverage": obj["coverage"], "scoreVarying": obj["scores"]["varying"], "scorePde": obj["scores"]["pde"], "scoreFlow": obj["scores"]["flow"], "scoreFixed": obj["scores"]["fixed"], "scoreOverall": obj["scores"]["overall"], "costVarying": obj["costs"]["varying"], "costFixed": obj["costs"]["fixed"], "costOverall": obj["costs"]["overall"], "publicScore": obj["publicScore"], "heldoutScore": obj["heldoutScore"], "conditionalHeldoutScore": obj["conditionalHeldoutScore"], "fullPublicTasks": "|".join(obj["fullPublicTasks"])}
            row.update(obj["outcomes"])
            row.update({"conditional" + key.title(): value for key, value in obj["conditionalOutcomes"].items()})
            writer.writerow(row)
    with (out_dir / "task-results.csv").open("w", newline="", encoding="utf-8") as f:
        fields = ["configuration", "task", "score", "cost", "publicScore", "heldoutScore", "submitted", "reported"]
        writer = csv.DictWriter(f, fieldnames=fields)
        writer.writeheader()
        writer.writerows(flat_task_rows)
    print(json.dumps({"metadata": metadata, "representativeCount": len(reps), "configurationCount": len(configurations), "taskResultRows": len(flat_task_rows), "astraMedium": next(x for x in configurations if x["id"] == "gpt-6-astra--medium")["scores"]}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
