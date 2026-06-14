# NOVA 部署清单

## 1. 推送 GitHub

在 GitHub 新建空仓库，例如 `nova-career-agent`，不要勾选初始化 README。

然后在项目目录执行：

```bash
git branch -M main
git remote add origin https://github.com/<your-name>/nova-career-agent.git
git push -u origin main
```

如果已经添加过 remote，使用：

```bash
git remote set-url origin https://github.com/<your-name>/nova-career-agent.git
git push -u origin main
```

## 2. 初始化 Supabase

1. 创建 Supabase 项目。
2. 打开 SQL Editor。
3. 执行 `supabase/schema.sql`。
4. 复制 Project URL 和 anon public key。

## 3. 部署 Vercel

推荐方式：

1. 打开 Vercel。
2. Import Git Repository。
3. 选择 GitHub 上的 `nova-career-agent`。
4. Framework Preset 选择 Next.js。
5. 添加环境变量：

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
DEEPSEEK_API_KEY=
DEEPSEEK_MODEL=deepseek-v4-flash
DEEPSEEK_BASE_URL=https://api.deepseek.com
```

没有 DeepSeek Key 时，`DEEPSEEK_API_KEY` 可以留空，项目会使用 mock fallback。

## 4. Vercel CLI 可选方式

```bash
npx vercel login
npx vercel link
npx vercel env add NEXT_PUBLIC_SUPABASE_URL production
npx vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
npx vercel env add DEEPSEEK_API_KEY production
npx vercel env add DEEPSEEK_MODEL production
npx vercel env add DEEPSEEK_BASE_URL production
npx vercel --prod
```

## 5. 部署后验收

- 首页显示 NOVA。
- `/profile` 可以填写画像或上传 PDF / Word 简历，单文件不超过 4MB。
- `/result` 可以展示职业报告。
- `/resume` 可以展示简历建议。
- `/roadmap` 可以展示 4 周学习路径。
- `/dashboard` 可以展示历史记录。
- 没有 DeepSeek Key 时仍能通过 mock fallback 完成演示。
