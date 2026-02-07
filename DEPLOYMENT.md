# 部署指南

下面给出几种常见部署方式的要点：Vercel、Docker（推荐使用 PostgreSQL）以及在有持久化磁盘的 VM 上使用 SQLite。

## 公共准备工作
- 在部署前，确保在目标环境中设置所有必要环境变量（参考 `.env.example`）。至少要有：
  - `DATABASE_URL`、`NEXTAUTH_URL`、`AUTH_SECRET`、`SESSION_SECRET`、邮件相关配置（如需）以及 Passport 配置（如需）。
- 运行 Prisma 生成与迁移：生产环境使用 `npx prisma migrate deploy`，开发使用 `npx prisma migrate dev`。

## 1) Vercel（适合 Next.js）
- 优点：自动构建、CD、易用。
- 注意：Vercel 的 Serverless 环境对本地文件写入（SQLite）支持有限且不可持久化，推荐生产使用 PostgreSQL 或 MySQL。

步骤：
1. 在 Vercel 仪表盘创建新项目并连接仓库。
2. 在 Project Settings -> Environment Variables 中添加生产环境变量：`DATABASE_URL`（指向托管数据库）、`NEXTAUTH_URL`、`AUTH_SECRET`、`SESSION_SECRET` 等。
3. 在构建设置中保持默认 `Build Command` 为 `npm run build`，`Output Directory` 不需要修改（Next.js App Router）。
4. 部署后在服务器上运行迁移：

```bash
# 在 CI/CD 脚本中或在你能访问的主机上执行
npx prisma generate
npx prisma migrate deploy
```

## 2) Docker + PostgreSQL（推荐生产）

以下是一个示例 `docker-compose.yml`：

```yaml
version: '3.8'
services:
  db:
    image: postgres:15
    restart: always
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: example
      POSTGRES_DB: alive
    volumes:
      - db-data:/var/lib/postgresql/data

  web:
    image: node:24
    working_dir: /app
    volumes:
      - ./:/app
    command: bash -lc "npm install && npx prisma generate && npx prisma migrate deploy && npm run start"
    ports:
      - '3000:3000'
    environment:
      DATABASE_URL: postgres://postgres:example@db:5432/alive
      NEXTAUTH_URL: https://yourdomain.example
      AUTH_SECRET: your_auth_secret
      SESSION_SECRET: your_session_secret
    depends_on:
      - db

volumes:
  db-data:
```

使用方法：

```bash
docker compose up -d --build
```

注意：在容器中运行 `npx prisma migrate deploy` 会把迁移应用到数据库。

## 3) 在有磁盘的 VM / 自托管（若使用 SQLite）
- 如果仍使用 SQLite，请确保 `database.db` 文件保存在宿主机并在重启/扩容时能保持不变（例如绑定宿主目录或容器卷）。

示例（在服务器上）：

```bash
git clone <repo>
cd alive
cp .env.example .env
# 编辑 .env，将 DATABASE_URL 保持为 file:./database.db
npm install
npx prisma generate
npx prisma migrate deploy
npm run build
npm run start
```

为了后台运行，可使用 `pm2` 或 systemd：

```bash
# 使用 pm2
npm install -g pm2
pm2 start "npm run start" --name alive
```

## 迁移和备份策略
- 无论使用哪种数据库，先在 staging 环境上测试迁移再推进到生产。
- 如果使用 SQLite，请定期备份 `database.db` 文件；若使用 PostgreSQL，设置数据库备份策略。

## 小结与建议
- 开发可以使用默认的 SQLite 快速启动。
- 生产建议改用托管数据库（Postgres/MySQL），并在部署流程中运行 `npx prisma migrate deploy`。
- 在托管平台（Vercel 等）部署时，确保环境变量完整且不要依赖本地文件系统持久化来保存数据库文件。
