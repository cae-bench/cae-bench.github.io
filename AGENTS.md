# CAE Benchmark Pages 工程约定

本仓库用于展示 CAE Benchmark 论文成果。内容必须区分已验证的研究结果和占位示例；不得把占位数字、模型名称、论文信息或结论呈现为真实事实。项目采用 Bun、Vue 3、TypeScript、Vite、Tailwind CSS 4 与 Biome。

## 文档导航

- 开发、检查、部署与数据更新入口：[ai-docs/development.md](ai-docs/development.md)
- 数据来源与统计口径：[ai-docs/data-sources.md](ai-docs/data-sources.md)
- 前端结构与 Vue / TypeScript 约定：[ai-docs/standards/frontend.md](ai-docs/standards/frontend.md)
- 视觉与无障碍约定：[ai-docs/standards/design.md](ai-docs/standards/design.md)
- 测试约定：[ai-docs/standards/testing.md](ai-docs/standards/testing.md)
- 文档维护约定：[ai-docs/standards/documentation.md](ai-docs/standards/documentation.md)
- 规范索引：[ai-docs/standards/README.md](ai-docs/standards/README.md)；数据来源、统计口径、验证与 subagent 评审、依赖和生命周期按需查阅。

## 日常开发

- 使用根目录 `package.json` 中的 Bun 脚本运行开发、构建、类型检查、lint 和格式化。
- 页面组件负责组合和展示；独立可复用的展示组件放在 `src/components/`；单页面状态与逻辑留在页面内，跨组件纯逻辑提取到 `src/lib/`。
- 依赖方向保持单向：入口 / 页面可以组合组件与共享逻辑；共享组件不得依赖页面。
- 添加或更改技术行为时同步更新相关文档。避免无需求引入路由、全局状态或服务端能力。
- 不提交真实研究结论的改写或虚构引用。收到正式数据后，记录其来源和统计口径。
