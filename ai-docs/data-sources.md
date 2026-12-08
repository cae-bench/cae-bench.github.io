# 数据与文案来源

数据由 `scripts/export-paper-data.py` 从论文仓库读取，不运行新实验。

| 内容 | 来源 |
| --- | --- |
| 成绩、成本和结果分类 | `figures/data/experiment_results.json` |
| 公开全部满分后的留出成绩 | `supplement/heldout_losses.json` |
| 题目与用例 | `supplement/reference_records.json` |
| 文案 | 论文 TeX、CAE-Bench 仓库 `README.md` |
| 论文信息与原图 | `preamble.tex`、arXiv:2611.21273、`figures/` |

页面显示 RC7；来源版本、文件 SHA256 和提交标识保留在导出元数据中。

- 成绩存储为 0–1，显示为 0–100。任务内平均用例成绩，再等权平均有报告的任务。
- 结果分布按用例数计算，与等题权重成绩区分。条件留出分析按每个模型自己的合格题目集合计算。
- API 成本按论文汇率换算为 USD / task；成本图使用对数轴。
- 缺失报告保留 `null`，不补零。已报告但未提交的结果按论文计零。
- 当前模型数、配置数和有效报告数见 [benchmark.json](../public/data/benchmark.json) 的 `metadata`。

网页交互图根据上述记录绘制；原论文图单独提供下载。标题、说明优先直接选用论文和项目 README 的表述。
