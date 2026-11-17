# CAE-Bench website

论文成果与数据展示网站，使用 Vue 3、TypeScript、Vite、Tailwind CSS 4 和 Bun。

## 开发与检查

```sh
bun install --frozen-lockfile
bun run dev
bun run test
bun run build
```

生产文件位于 `dist/`。部署到子目录时设置 Vite 的 `base`。

## 数据更新

默认读取同级 `CAE-Benchmark-paper` 仓库；导出需要 Python 3.10+：

```sh
python scripts/export-paper-data.py
```

也可用 `--source-root` 指定论文仓库。更新后核对论文表格，运行测试与构建。原图位于 `public/figures/`。

统计来源和口径见[数据说明](ai-docs/data-sources.md)。
