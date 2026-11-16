# CAE Benchmark Pages

面向 CAE Benchmark 论文成果展示的 Web 项目。技术栈为 Bun、Vue 3、TypeScript、Vite、Tailwind CSS 4 和 Biome。

## 环境要求

- [Bun](https://bun.sh/) 1.4 或更新版本

确认 Bun 已安装：

```sh
bun --version
```

## 安装与开发

首次克隆仓库后，在项目根目录安装依赖并启动本地开发服务器：

```sh
bun install
bun run dev
```

Vite 会输出本地访问地址；编辑 `src/` 下的 Vue、TypeScript 或样式文件后，浏览器会自动刷新。锁文件已提交时，可用 `bun install --frozen-lockfile` 按锁定版本安装。

## 常用命令

| 命令 | 用途 |
| --- | --- |
| `bun run dev` | 启动开发服务器 |
| `bun run typecheck` | 执行 Vue / TypeScript 类型检查 |
| `bun run lint` | 使用 Biome 检查代码 |
| `bun run lint:fix` | 自动修复可修复的 lint 问题 |
| `bun run format` | 格式化支持的源码文件 |
| `bun run format:check` | 检查格式，不写入文件 |
| `bun run build` | 类型检查并生成生产构建 |
| `bun run preview` | 本地预览生产构建 |

依赖版本由 `package.json` 声明，精确解析结果记录在 `bun.lock`。修改依赖后提交更新后的锁文件；CI 或干净环境可使用 `bun install --frozen-lockfile` 确保安装结果与锁文件一致。
