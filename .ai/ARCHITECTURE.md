# NOVA架构设计

## 1. 架构定位

NOVA采用“一天半可交付 MVP”架构。

本项目不做过度简化，也不做完整商业系统。核心目标是在有限时间内交付一个可演示、可保存、可回看、可逐步接入真实 AI 的产品闭环。

产品副标题：

- 大学生职业成长智能体

核心闭环：

首页 -> 学生画像填写 -> 岗位匹配结果 -> 简历建议 -> 学习路径 -> 历史记录

## 2. 交付优先级

优先实现：

1. mock AI 分析结果
2. 完整页面闭环
3. Supabase 保存和读取
4. dashboard 历史记录

最后实现：

1. DeepSeek API 接入
2. DeepSeek 接入失败时保留 mock fallback

明确不做：

- 登录注册
- 企业端
- 支付
- 爬虫
- 简历文件上传
- 复杂权限
- 复杂聊天系统

## 3. 技术栈约束

必须使用：

- Next.js
- TypeScript
- Tailwind CSS
- Supabase
- DeepSeek API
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

## 4. 分阶段架构

### Stage 1：Mock 前端闭环

对应任务：

- `TASK-001`
- `TASK-002`
- `TASK-003`
- `TASK-004`
- `TASK-005`

目标：

- 先完成全部核心页面。
- 使用 mock AI 分析结果。
- 使用 localStorage 串联当前分析结果。
- 不依赖 OpenAI。
- 不依赖 Supabase。

数据流：

1. 用户进入 `/profile`
2. 用户提交学生画像
3. 前端调用 `lib/mock/analyze.ts`
4. mock 生成 `AnalysisResult`
5. `lib/storage/analysis.ts` 确保存在 `visitor_id`
6. 生成本地 `analysis_result_id`
7. localStorage 保存 `latest_analysis_result_id`
8. mock 结果按 id 存入本地结果缓存
9. 跳转 `/result`
10. `/result` 根据 `latest_analysis_result_id` 读取结果
11. `/resume` 和 `/roadmap` 复用同一份结果

Stage 1 验收重点：

- 无数据库也能演示。
- 无 OpenAI 也能演示。
- 首页 -> 画像填写 -> 结果 -> 简历建议 -> 学习路径可以跑通。

### Stage 2：Supabase 持久化和历史记录

对应任务：

- `TASK-006`

目标：

- 接入 Supabase。
- 保存 `student_profiles`。
- 保存 `analysis_results`。
- 使用 `visitor_id` 支持匿名历史记录。
- 完成 `/dashboard`。

数据流：

1. 用户提交 `/profile`
2. 系统生成或读取 localStorage 中的 `visitor_id`
3. 系统生成 mock 分析结果
4. 保存画像到 `student_profiles`
5. 保存分析结果到 `analysis_results`
6. localStorage 保存 `latest_analysis_result_id`
7. 跳转 `/result`
8. `/result` 优先根据 `latest_analysis_result_id` 读取 Supabase 记录
9. `/dashboard` 按 `visitor_id` 查询历史记录

Stage 2 验收重点：

- Supabase 能保存画像和分析结果。
- dashboard 能展示历史记录。
- 点击历史记录能回看结果。
- 不需要登录注册。
- 不实现复杂权限系统。

### Stage 3：DeepSeek API 接入和 fallback

对应任务：

- `TASK-007`

目标：

- 实现 `app/api/analyze/route.ts`。
- 在服务端调用 DeepSeek API。
- 使用 schema 校验 AI 输出。
- 保存真实 AI 分析结果到 Supabase。
- DeepSeek 失败时回退到 mock 分析。

数据流：

1. `/profile` 提交学生画像
2. 前端调用 `/api/analyze`
3. API 校验输入
4. API 获取或创建 `visitor_id`
5. API 优先调用 DeepSeek
6. DeepSeek 成功时生成真实结构化结果
7. DeepSeek 失败时调用 mock fallback
8. API 保存 `student_profiles`
9. API 保存 `analysis_results`
10. API 返回 `analysis_result.id`
11. 前端写入 localStorage `latest_analysis_result_id`
12. 前端跳转 `/result`

Stage 3 验收重点：

- DeepSeek Key 不暴露到客户端。
- AI 输出结构稳定。
- fallback 可用。
- 答辩现场不会因为 API 波动中断。

### Stage 4：最终打磨和答辩检查

对应任务：

- `TASK-008`

目标：

- 修复明显体验问题。
- 统一 UI。
- 检查加载态、空状态、错误态。
- 跑通最终答辩流程。

## 5. 推荐目录结构

采用 Next.js App Router。

推荐目录结构：

- `app/`
  - `page.tsx`：首页
  - `profile/page.tsx`：学生画像填写页
  - `result/page.tsx`：岗位匹配结果页
  - `resume/page.tsx`：简历建议页
  - `roadmap/page.tsx`：学习路径页
  - `dashboard/page.tsx`：历史记录页
  - `api/analyze/route.ts`：DeepSeek API 接入阶段实现
- `components/`
  - `layout/`：导航、页面容器
  - `home/`：首页组件
  - `profile/`：画像表单组件
  - `result/`：岗位结果组件
  - `resume/`：简历建议组件
  - `roadmap/`：学习路径组件
  - `dashboard/`：历史记录组件
  - `ui/`：基础 UI 组件
- `lib/`
  - `mock/analyze.ts`：mock AI 分析生成
  - `storage/analysis.ts`：localStorage 读写封装
  - `schemas/profile.ts`：学生画像校验
  - `schemas/analysis.ts`：分析结果校验
  - `types/profile.ts`：学生画像类型
  - `types/analysis.ts`：分析结果类型
  - `types/database.ts`：Supabase 数据类型
  - `supabase/`：Supabase client 与数据读写函数
  - `deepseek/`：DeepSeek 调用封装
  - `utils.ts`：通用工具函数
- `supabase/`
  - `schema.sql`：数据库表结构

## 6. 页面职责

### `/`

职责：

- 展示产品名“NOVA”。
- 展示副标题“大学生职业成长智能体”。
- 展示核心能力。
- 引导进入 `/profile`。

数据依赖：

- 不依赖 Supabase。
- 不调用 OpenAI。

### `/profile`

Stage 1 职责：

- 收集学生画像。
- 进行前端校验。
- 调用 `lib/mock/analyze.ts`。
- 使用 `lib/storage/analysis.ts` 保存 `visitor_id` 和 `latest_analysis_result_id`。
- 跳转 `/result`。

Stage 2 职责：

- 继续使用 mock 分析。
- 将画像保存到 Supabase `student_profiles`。
- 将 mock 分析保存到 Supabase `analysis_results`。
- 将 Supabase 返回的分析结果 ID 写入 `latest_analysis_result_id`。

Stage 3 职责：

- 调用 `/api/analyze`。
- DeepSeek 成功时使用真实结果。
- DeepSeek 失败时使用 mock fallback。
- 保存结果后跳转 `/result`。

### `/result`

Stage 1 职责：

- 根据 localStorage 中的 `latest_analysis_result_id` 读取本地 mock 结果。
- 展示 3 个岗位推荐。
- 展示匹配分数、推荐理由、用户优势、能力短板、补强建议。
- 提供进入 `/resume` 和 `/roadmap` 的入口。

Stage 2 和 Stage 3 职责：

- 优先根据 `latest_analysis_result_id` 读取 Supabase 中的 `analysis_results`。
- 如果 Supabase 读取失败，可回退读取本地 mock 缓存。
- 支持从 dashboard 点击历史记录进入指定结果。

### `/resume`

职责：

- 读取当前分析结果中的 `resumeAdvice`。
- 展示经历改写建议、技能关键词、项目亮点、风险提醒。
- 缺少结果时引导返回 `/profile`。

### `/roadmap`

职责：

- 读取当前分析结果中的 `roadmap`。
- 展示第 1 到第 4 周目标。
- 展示推荐练习项目和投递建议。
- 缺少结果时引导返回 `/profile`。

### `/dashboard`

Stage 1 职责：

- 可以展示空状态或最近一次本地结果入口。

Stage 2 和 Stage 3 职责：

- 根据 `visitor_id` 查询 Supabase 历史记录。
- 展示创建时间、目标方向、最高匹配岗位。
- 点击记录进入对应 `/result`。

## 7. localStorage 设计

必须保存：

- `visitor_id`：匿名访客 ID，首次使用时生成，后续复用。
- `latest_analysis_result_id`：最近一次分析结果 ID。

建议保存：

- `mock_analysis_results`：本地 mock 结果缓存，按分析结果 ID 存储，用于 Stage 1 和 fallback。

封装文件：

- `lib/storage/analysis.ts`

推荐函数：

- `getOrCreateVisitorId()`
- `getVisitorId()`
- `saveLatestAnalysisResultId(id)`
- `getLatestAnalysisResultId()`
- `saveMockAnalysisResult(result)`
- `getMockAnalysisResult(id)`
- `getLatestMockAnalysisResult()`

规则：

- 页面组件不要直接散落调用 localStorage。
- 所有 localStorage 操作集中到 `lib/storage/analysis.ts`。
- 读取 localStorage 时必须处理浏览器环境判断。
- JSON 解析失败时返回 `null`，页面展示友好空状态。

## 8. Mock 分析设计

文件：

- `lib/mock/analyze.ts`

推荐函数：

- `generateMockAnalysis(profile: StudentProfileInput, visitorId: string): AnalysisResult`

mock 结果必须包含：

- 职业画像摘要
- 3 个岗位推荐
- 能力差距分析
- 简历优化建议
- 4 周学习路径
- 求职行动计划

要求：

- mock 内容要结合用户输入。
- 3 个岗位方向要有区分度。
- 匹配分数不能全部相同。
- 输出结构必须与 OpenAI 结果一致。
- 页面组件不能关心结果来自 mock 还是 OpenAI。

## 9. Supabase 数据模型

必须保存两类数据：

- `student_profiles`
- `analysis_results`

### `student_profiles`

字段建议：

- `id`：uuid，主键
- `created_at`：timestamp
- `visitor_id`：text
- `display_name`：text
- `school`：text
- `major`：text
- `grade`：text
- `target_city`：text
- `job_goal`：text
- `target_industry`：text
- `job_type`：text
- `skills`：jsonb
- `projects`：jsonb
- `experiences`：jsonb，可选
- `resume_status`：text
- `weekly_study_hours`：integer

### `analysis_results`

字段建议：

- `id`：uuid，主键
- `created_at`：timestamp
- `visitor_id`：text
- `profile_id`：uuid，关联 `student_profiles.id`
- `source`：text，取值可为 `mock` 或 `deepseek`
- `summary`：jsonb
- `job_matches`：jsonb
- `gap_analysis`：jsonb
- `resume_advice`：jsonb
- `roadmap`：jsonb
- `action_plan`：jsonb
- `raw_ai_response`：jsonb，可选

## 10. Supabase 使用规则

- Supabase 从 `TASK-006` 开始接入。
- 不做登录注册。
- 使用 `visitor_id` 做匿名历史记录关联。
- 客户端只能使用 anon key。
- service role key 不得暴露到客户端。
- `.env.example` 只写环境变量名，不写真实密钥。
- 不使用 Prisma。
- 不实现复杂权限系统。

## 11. DeepSeek API 架构

DeepSeek 从 `TASK-007` 开始接入。

服务端入口：

- `app/api/analyze/route.ts`

调用原则：

- DeepSeek API Key 只在服务端使用。
- 输入必须通过 zod 校验。
- 输出必须是结构化 JSON。
- 输出必须通过 schema 校验。
- 校验通过后才能保存到 Supabase。
- 失败时必须走 mock fallback。

API 返回建议：

- `analysisResultId`
- `source`：`deepseek` 或 `mock`
- `fallbackUsed`：boolean

## 12. TypeScript 类型建议

核心类型：

- `StudentProfileInput`
- `ProjectExperience`
- `SkillSet`
- `ProfileSummary`
- `JobMatch`
- `GapAnalysis`
- `ResumeAdvice`
- `Roadmap`
- `ActionPlan`
- `AnalysisResult`

规则：

- mock 输出和 DeepSeek 输出使用同一套 `AnalysisResult`。
- 页面组件只依赖统一类型。
- Supabase JSON 字段保存同一套结构。
- zod schema 与 TypeScript 类型保持一致。

## 13. UI 架构

风格关键词：

- 年轻
- 清爽
- 有腾讯训练营项目感
- 偏 SaaS 产品
- 首页有产品感
- 结果页适合答辩展示

要求：

- 首页表达清楚。
- 表单填写顺畅。
- 结果页重点突出。
- 简历建议和学习路径易读。
- dashboard 简洁，不做复杂数据分析平台。
- 移动端和桌面端都不能出现明显内容溢出。

## 14. 部署与环境变量

目标部署平台：

- Vercel

环境变量建议：

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `DEEPSEEK_API_KEY`
- `DEEPSEEK_MODEL`

规则：

- Phase mock 阶段不依赖环境变量。
- Supabase 阶段才要求 Supabase 环境变量。
- DeepSeek 阶段才要求 DeepSeek 环境变量。
- 不把任何真实密钥写入代码或文档。

## 15. 最终验收路径

最终必须跑通：

1. 打开 `/`
2. 进入 `/profile`
3. 填写学生画像
4. 生成岗位匹配
5. 查看 `/result`
6. 查看 `/resume`
7. 查看 `/roadmap`
8. 查看 `/dashboard`
9. 从历史记录回看结果

验收要求：

- mock 可用。
- Supabase 保存和读取可用。
- DeepSeek 成功时使用真实结果。
- DeepSeek 失败时 fallback 可用。
- localStorage 正确保存 `visitor_id` 和 `latest_analysis_result_id`。
- 不包含明确不做的功能。

