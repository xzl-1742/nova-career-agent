# NOVA

大学生职业成长智能体。用户可以填写学生画像或上传 PDF / Word 简历，NOVA 会生成岗位方向、能力差距、简历优化建议、4 周学习路径和历史记录。

## 功能范围

- 首页产品展示
- 学生画像填写
- PDF / Word 简历文本识别，单文件建议不超过 4MB
- Mock / DeepSeek AI 职业分析
- 岗位方向推荐，不使用匹配分数
- 能力差距分析
- 简历优化建议
- 4 周学习路径
- Supabase 历史记录
- 右上角 NOVA 小助手对话

暂不包含登录注册、企业端、支付、爬虫、复杂聊天系统、简历文件深度结构化解析。

## 技术栈

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase
- DeepSeek API
- Mock fallback
- Vercel

## 本地运行

```bash
npm install
cp .env.example .env.local
npm run dev
```

打开 `http://localhost:3000`。

没有配置 Supabase 或 DeepSeek Key 时，项目仍可通过 mock fallback 完成演示流程。

## 环境变量

参考 `.env.example`：

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
DEEPSEEK_API_KEY=
DEEPSEEK_MODEL=deepseek-v4-flash
DEEPSEEK_BASE_URL=https://api.deepseek.com
```

说明：

- `NEXT_PUBLIC_SUPABASE_URL` 和 `NEXT_PUBLIC_SUPABASE_ANON_KEY` 用于保存画像和分析历史。
- `DEEPSEEK_API_KEY` 为空时会自动使用 mock 分析，不影响演示。
- `DEEPSEEK_MODEL` 可按账号可用模型调整。

## Supabase 初始化

1. 创建 Supabase 项目。
2. 打开 SQL Editor。
3. 执行 `supabase/schema.sql`。
4. 将项目的 URL 和 anon key 填入 `.env.local` 或 Vercel 环境变量。

数据库表：

- `student_profiles`
- `analysis_results`

项目不做登录，因此使用浏览器本地生成的 `visitor_id` 关联历史记录。

## Vercel 部署

1. 将代码推送到 GitHub。
2. 在 Vercel 导入该 GitHub 仓库。
3. Framework 选择 Next.js。
4. 添加环境变量：
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `DEEPSEEK_API_KEY`
   - `DEEPSEEK_MODEL`
   - `DEEPSEEK_BASE_URL`
5. 部署后访问 Vercel 生成的线上链接。

如果没有 DeepSeek Key，可以不填写 `DEEPSEEK_API_KEY`，项目会使用 mock fallback，保证答辩演示可用。

## 演示流程

1. 打开首页，介绍 NOVA。
2. 点击开始生成方案，进入 `/profile`。
3. 填写学生画像，或上传 PDF / Word 简历自动识别。
4. 生成职业成长方案。
5. 在 `/result` 查看优先推荐方向、可探索方向、优势、短板和行动建议。
6. 在 `/resume` 查看简历优化建议。
7. 在 `/roadmap` 查看 4 周学习路径。
8. 在 `/dashboard` 查看历史记录。
9. 使用右上角 NOVA 小助手进行页面导航或报告解释。

## 常用命令

```bash
npm run dev
npm run typecheck
npm run build
npm run start
```

## 部署前检查

- `npm run typecheck`
- `npm run build`
- `.env.example` 已包含必要变量
- `supabase/schema.sql` 已可直接执行
- DeepSeek 不可用时 mock fallback 可正常返回结果
