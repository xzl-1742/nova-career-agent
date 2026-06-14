# NOVA项目上下文

## 当前项目

项目名称：NOVA：大学生职业成长智能体

当前定位：

- 腾讯训练营项目
- 面向大学生的职业成长智能体
- 当前阶段为工程规范阶段
- 已创建 `.ai/` 项目规范目录

## 用户要求摘要

用户要求 Codex 作为 AI 全栈项目架构师和开发助手，不作为普通代码生成器。

后续开发必须严格按项目规范执行：

- 先读 `.ai/` 文档
- 每次只执行一个 task
- 每次开发前先说明计划
- 每次开发后说明修改了哪些文件
- 不要一次性开发完整项目
- 不要擅自引入新依赖
- 不要扩展 MVP 之外的功能

## 固定技术栈

必须使用：

- Next.js
- TypeScript
- Tailwind CSS
- Supabase
- OpenAI API
- Vercel

允许使用：

- shadcn/ui
- lucide-react
- react-hook-form
- zod
- clsx
- tailwind-merge
- recharts
- sonner

禁止使用：

- Redux
- Zustand
- Prisma
- tRPC
- 爬虫
- 支付系统
- 企业端后台
- 复杂聊天系统
- 过度复杂的权限系统
- 微服务架构
- Docker
- Kubernetes

## MVP 范围

只做：

- 首页
- 学生画像填写页
- AI 岗位匹配结果页
- 能力差距分析
- 简历优化建议
- 学习路径生成
- 简单历史记录页面

不做：

- 真实招聘数据抓取
- 用户之间聊天
- 企业 HR 后台
- 简历文件上传解析
- 支付功能
- 复杂数据分析平台

## 已生成的项目规范文件

- `.ai/PRD.md`
- `.ai/ARCHITECTURE.md`
- `.ai/RULES.md`
- `.ai/TASKS.md`
- `.ai/PROMPTS.md`
- `.ai/ACCEPTANCE.md`

## 当前状态

当前只完成项目规范文档。

尚未执行：

- 未初始化 Next.js 项目
- 未写业务代码
- 未安装依赖
- 未连接 Supabase
- 未调用 OpenAI API
- 未启动开发服务器

## 下一步

等待用户确认后，从 `.ai/TASKS.md` 的 Task 1 开始执行。

执行 Task 1 前必须先说明计划，并严格限制在 Task 1 范围内。




