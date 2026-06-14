# NOVA任务拆解

## 任务执行规则

- 项目时间按一天半可交付 MVP 规划。
- 不做过度简化，也不做完整商业系统。
- 每次只执行一个 task。
- 每次开发前先说明计划。
- 每次开发后说明修改了哪些文件。
- 不要擅自引入新依赖。
- 不要跳过验收标准。
- 优先顺序：mock AI 分析结果 -> 完整页面闭环 -> Supabase 保存和读取 -> dashboard 历史记录 -> DeepSeek API 接入。
- DeepSeek 接入失败时必须保留 mock fallback。

## MVP 必须实现

- 首页 `/`
- 学生画像填写页 `/profile`
- 岗位匹配结果页 `/result`
- 简历建议页 `/resume`
- 学习路径页 `/roadmap`
- 历史记录页 `/dashboard`
- Supabase 保存 `student_profiles` 和 `analysis_results`
- localStorage 保存 `visitor_id` 和 `latest_analysis_result_id`

## 明确不做

- 登录注册
- 企业端
- 支付
- 爬虫
- 简历文件上传
- 复杂权限
- 复杂聊天系统

## TASK-001：项目初始化与基础 UI

目标：

- 初始化 Next.js + TypeScript + Tailwind CSS 项目。
- 建立基础目录结构。
- 配置全局样式、基础布局和导航。
- 形成后续页面复用的 SaaS 产品视觉骨架。

涉及文件：

- `package.json`
- `next.config.*`
- `tsconfig.json`
- `tailwind.config.*`
- `postcss.config.*`
- `app/layout.tsx`
- `app/globals.css`
- `components/layout/*`
- `components/ui/*`
- `lib/utils.ts`

验收标准：

- 项目可以本地启动。
- TypeScript 和 Tailwind CSS 可用。
- `/` 路由可以正常访问。
- 基础导航包含 `/profile`、`/result`、`/resume`、`/roadmap`、`/dashboard`。
- 页面有统一布局容器和基础视觉风格。
- 未引入禁止依赖。
- 未实现业务 AI、Supabase 或 OpenAI 逻辑。

## TASK-002：首页

目标：

- 完成首页 `/`。
- 展示产品名称“NOVA”。
- 展示副标题“大学生职业成长智能体”。
- 用清晰的产品化表达说明岗位匹配、能力差距、简历建议、学习路径能力。
- 提供进入 `/profile` 的主入口。

涉及文件：

- `app/page.tsx`
- `components/home/*`
- `components/layout/*`

验收标准：

- 首页展示产品名“NOVA”。
- 首页展示副标题“大学生职业成长智能体”。
- 首页展示核心能力：岗位匹配、能力差距、简历建议、学习路径。
- 点击主按钮可以进入 `/profile`。
- 页面风格年轻、清爽、有 SaaS 产品感，适合答辩开场。
- 不调用 Supabase。
- 不调用 OpenAI。

## TASK-003：学生画像表单

目标：

- 完成学生画像填写页 `/profile`。
- 使用表单收集生成岗位匹配所需的结构化输入。
- 完成前端校验和提交入口。
- 暂时不接 OpenAI，提交后交给 mock 分析流程。

涉及文件：

- `app/profile/page.tsx`
- `components/profile/*`
- `lib/types/profile.ts`
- `lib/schemas/profile.ts`

验收标准：

- 表单包含基本信息、求职目标、技能、项目经历、简历现状、每周学习时间。
- 必填项缺失时有清晰提示。
- 提交时可以得到结构化 `StudentProfileInput` 数据。
- 页面包含提交 loading 状态和错误提示位置。
- 不调用 OpenAI。
- 不要求用户登录。
- 不实现简历上传。

## TASK-004：Mock AI 分析 + localStorage 串联结果页

目标：

- 实现 mock AI 分析结果生成。
- 使用 localStorage 串联 `/profile` 和 `/result`。
- 完成岗位匹配结果页 `/result`。
- 让前端在无 OpenAI 的情况下完成“画像填写 -> 岗位结果”闭环。

涉及文件：

- `app/profile/page.tsx`
- `app/result/page.tsx`
- `components/profile/*`
- `components/result/*`
- `lib/mock/analyze.ts`
- `lib/storage/analysis.ts`
- `lib/types/analysis.ts`
- `lib/types/profile.ts`

验收标准：

- `/profile` 提交后生成 mock 分析结果。
- mock 分析结果包含职业画像、3 个岗位推荐、能力差距、简历建议、4 周学习路径、行动计划。
- localStorage 保存 `visitor_id`。
- localStorage 保存 `latest_analysis_result_id`。
- mock 结果可以通过 `latest_analysis_result_id` 找回。
- 成功后跳转到 `/result`。
- `/result` 展示 3 个岗位方向。
- 每个岗位展示岗位名称、匹配分数、推荐理由、用户优势、能力短板、补强建议。
- `/result` 缺少结果时有友好空状态，并引导返回 `/profile`。
- 不调用 Supabase。
- 不调用 OpenAI。

## TASK-005：简历建议页 + 学习路径页

目标：

- 完成 `/resume` 简历建议页。
- 完成 `/roadmap` 学习路径页。
- 继续使用 mock 分析结果和 localStorage 串联。
- 完成前端 MVP 主流程闭环。

涉及文件：

- `app/resume/page.tsx`
- `app/roadmap/page.tsx`
- `components/resume/*`
- `components/roadmap/*`
- `lib/storage/analysis.ts`
- `lib/types/analysis.ts`

验收标准：

- `/resume` 展示经历改写建议、技能关键词、项目亮点、风险提醒。
- `/roadmap` 展示第 1 到第 4 周目标、推荐练习项目、投递建议。
- 两个页面都通过 localStorage 中的 `latest_analysis_result_id` 找到当前结果。
- 两个页面缺少结果时有友好空状态，并引导返回 `/profile`。
- 完整流程可跑通：首页 -> 画像填写 -> 结果 -> 简历建议 -> 学习路径。
- 不调用 Supabase。
- 不调用 OpenAI。

## TASK-006：Supabase 数据层 + 历史记录页

目标：

- 接入 Supabase 数据层。
- 保存学生画像到 `student_profiles`。
- 保存分析结果到 `analysis_results`。
- 使用 `visitor_id` 关联匿名用户历史记录。
- 完成 `/dashboard` 历史记录页。

涉及文件：

- `app/profile/page.tsx`
- `app/dashboard/page.tsx`
- `components/dashboard/*`
- `lib/supabase/*`
- `lib/storage/analysis.ts`
- `lib/types/database.ts`
- `supabase/schema.sql`
- `.env.example`

验收标准：

- 提供 `student_profiles` 表结构。
- 提供 `analysis_results` 表结构。
- `.env.example` 包含 Supabase 必要环境变量名，但不包含真实密钥。
- localStorage 保存并复用 `visitor_id`。
- 画像提交后可保存 `student_profiles`。
- mock 分析结果可保存 `analysis_results`。
- 保存成功后 localStorage 更新 `latest_analysis_result_id` 为 Supabase 结果 ID。
- `/dashboard` 展示当前 `visitor_id` 对应的历史记录。
- 每条历史记录展示创建时间、目标方向、最高匹配岗位。
- 点击历史记录可以进入对应 `/result`。
- 不使用 Prisma。
- 不实现登录注册。
- 不实现复杂权限。

## TASK-007：DeepSeek API 接入 + mock fallback

目标：

- 实现 DeepSeek API 接入。
- 使用真实 AI 生成结构化分析结果。
- 保留 mock fallback，避免答辩现场因 API 失败中断。
- 让 `/profile` 提交流程优先走真实 AI，失败时自动回退 mock。

涉及文件：

- `app/api/analyze/route.ts`
- `app/profile/page.tsx`
- `lib/deepseek/*`
- `lib/mock/analyze.ts`
- `lib/schemas/analysis.ts`
- `lib/schemas/profile.ts`
- `lib/types/analysis.ts`
- `lib/supabase/*`
- `.env.example`
- `.ai/PROMPTS.md`

验收标准：

- DeepSeek API Key 只在服务端使用。
- API 只接受通过 zod 校验的学生画像。
- DeepSeek 输出包含职业画像、3 个岗位推荐、能力差距、简历建议、4 周学习路径、行动计划。
- AI 输出通过 schema 校验后再保存到 Supabase。
- DeepSeek 调用失败、超时或解析失败时，自动使用 mock fallback。
- fallback 结果也能保存到 Supabase。
- 成功后 localStorage 更新 `latest_analysis_result_id`。
- 前端有清晰 loading 和错误提示。
- 不暴露服务端密钥。

## TASK-008：最终 UI 打磨 + 答辩演示检查

目标：

- 做最终 UI 打磨。
- 检查 6 个页面的完整答辩流程。
- 修复明显的空状态、加载态、移动端布局和展示问题。
- 准备一天半可交付 MVP 的演示稳定性。

涉及文件：

- `app/*`
- `components/*`
- `lib/storage/analysis.ts`
- `.ai/ACCEPTANCE.md`
- `.ai/PRD.md`

验收标准：

- 6 个页面均可访问：`/`、`/profile`、`/result`、`/resume`、`/roadmap`、`/dashboard`。
- 完整流程可跑通：首页 -> 画像填写 -> 结果 -> 简历建议 -> 学习路径 -> 历史记录。
- Supabase 可保存和读取 `student_profiles`、`analysis_results`。
- localStorage 正确保存 `visitor_id` 和 `latest_analysis_result_id`。
- DeepSeek 成功时展示真实分析结果。
- DeepSeek 失败时 mock fallback 可用。
- dashboard 可展示历史记录并跳转查看。
- 页面视觉统一，适合腾讯训练营答辩演示。
- 未实现登录注册、企业端、支付、爬虫、简历上传、复杂权限、复杂聊天系统。
- 未引入禁止依赖。

