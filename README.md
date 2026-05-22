# 食卡记

基于 Next.js、Vercel Postgres 和 OpenAI 视觉模型的个人饮食热量分析 WebApp。

## 功能

- 邀请码注册和登录
- 用户目标基础代谢/目标热量设置
- 按早餐、午餐、下午茶、晚餐、夜宵、加餐提交饮食照片
- OpenAI 识别食物、估算热量、点评并给出目标建议
- 今日热量差看板和简单历史记录
- 管理端创建邀请码、查看用户和 AI 调用概览

## 本地启动

1. 安装依赖：

```bash
npm install
```

2. 复制环境变量：

```bash
cp .env.example .env.local
```

3. 在 Vercel 绑定 Postgres/Neon 后填入 `POSTGRES_*` 环境变量，并设置：

```bash
OPENAI_API_KEY=your_openai_key
AUTH_SECRET=your_long_random_secret
```

4. 在数据库执行 `db/schema.sql`。

5. 创建第一个邀请码和管理员账号。可以先插入邀请码：

```sql
insert into invite_codes (code, max_uses, note)
values ('FIRST-INVITE', 10, 'initial invite');
```

注册后，将自己的账号设为管理员：

```sql
update users set role = 'admin' where email = 'your@email.com';
```

6. 启动：

```bash
npm run dev
```

## 隐私说明

照片只在提交请求中转为 base64 传给 OpenAI 分析，服务端不长期保存原图。数据库只保存结构化分析结果、食物条目、热量估算和 AI 调用日志。
