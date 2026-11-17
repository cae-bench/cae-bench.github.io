# 开发与部署

## 本地开发

```sh
bun install --frozen-lockfile
bun run dev
```

常用检查与构建：

```sh
bun run format:check
bun run lint
bun run test
bun run typecheck
bun run build
```

生产文件输出到 `dist/`。如需部署到子目录，可通过 `VITE_BASE_PATH` 设置 Vite 的 `base`。

## GitHub Actions

- `Repository checks` 在推送和 Pull Request 时运行，格式 / lint 与测试 / 构建并行执行。
- `Deploy to GitHub Pages` 仅支持手动触发。在仓库 **Settings → Pages → Build and deployment** 将 Source 设为 **GitHub Actions** 后，可在 Actions 页面选择该工作流并点击 **Run workflow**。
- 部署构建根据 GitHub Pages 配置设置资源路径，并发布 `dist/`。默认地址为 <https://jack-lab-at-eit.github.io/cae-benchmark-pages/>。

## 更新数据

默认从同级 `CAE-Benchmark-paper` 仓库导出数据，需要 Python 3.10+：

```sh
python scripts/export-paper-data.py
```

可通过 `--source-root` 指定论文仓库。更新后核对论文表格并运行测试与构建。原论文图位于 `public/figures/`。数据来源和统计口径见[数据说明](data-sources.md)。
