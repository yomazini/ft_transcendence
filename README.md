_This project has been created as part of the 42 curriculum by ymazini, eel-garo, osouadi, ebabkran, hkhairi._

# RedditLens: social intelligence for small teams

> Your customers already explain your market on Reddit. RedditLens reads a whole community in about 30 seconds, scores every comment, writes a SWOT where each point links to the real comment, and answers your questions with sources.

**Repository:** <https://github.com/yomazini/ft_transcendence> · **API docs:** `https://localhost:8080/api/docs` after `make up`

[![Stack](https://skillicons.dev/icons?i=nextjs,react,ts,tailwind,nestjs,python,fastapi,postgres,redis,nginx,docker,prometheus,grafana,githubactions)](#technical-stack)

**Contents:** [Description](#description) · [Screenshots](#screenshots) · [Instructions](#instructions) · [Team](#team-information) · [Project management](#project-management) · [Stack](#technical-stack) · [Database](#database-schema) · [Features](#features-list) · [Modules](#modules) · [Contributions](#individual-contributions) · [Resources](#resources) · [Contact](#contact)



## Description

**RedditLens** (first named InsightFlow) changes public Reddit discussions into market insight. A founder types a subreddit, a keyword, a post or a user. The platform collects the comment threads and gives a sentiment score to each comment. It keeps the comments as vectors and sends the most relevant comments to an LLM. The LLM writes a **SWOT analysis** and a **Blue Ocean** strategy canvas. The founder can then **ask questions** about the data (RAG). The answers cite the original comments.

**Goal:** give solo founders and small teams fast customer research ("what do customers really say?") at a low cost.

## Demo

[▶ Watch the demo](.github/assets/demo.mp4)


https://github.com/user-attachments/assets/2599957e-bcf6-4d6c-ac18-e82254c9a538


**Key features**

- Multi-tenant **organizations** with roles (Admin / Analyst / Viewer), email invitations and an **activity log** (logins, 2FA, password and team changes).
- Email + password signup, **42 OAuth** and **Google** login (optional), **2FA (TOTP)** with one-time **recovery codes**, password reset, change of email and password, GDPR export and account deletion. Emails are case-insensitive and every email link works once.
- **Jobs**: collect Reddit data by keyword, subreddit, post or user. The job status updates live in the browser (WebSocket).
- **Analysis**: VADER sentiment score for each comment, and an average sentiment score for each report. 384-dimension embeddings in PostgreSQL (`pgvector`). The LLM (Claude Sonnet through OpenRouter, Gemma as fallback) writes the SWOT and Blue Ocean reports; points that cite comments that do not exist are removed before saving.
- **RAG chat**: ask questions about the comments of a job. The answers cite their sources, and each source opens the original comment **on Reddit**.
- **Comments page**: every comment of a job with its sentiment, filters (positive / neutral / negative), search, sort, pages, a sentiment split bar and **CSV export**.
- **Analytics dashboard**: charts, date range and sentiment filters, live updates, report viewer, **CSV / XLSX / JSON export**, **copy a report as Markdown**.
- **Paid plans**: demo checkout with `stripe test-mode` (no real money). The plan limits the number of members.
- **Public API** with an API key for each organization.
- Security: ModSecurity **WAF**, HashiCorp **Vault** for secrets, data isolation for each organization, HTTPS only, **30 API requests per minute per IP** in nginx (burst 40).
- Operations: **Prometheus + Grafana** (8 dashboards, 5 alert rules), **status page** (Gatus), daily database **backups** to MinIO and a **restore procedure**.

### Screenshots

| Dashboard | Every comment, with its sentiment |
| --- | --- |
| ![Dashboard with KPIs, sentiment and AI insights](.github/assets/dashboard.jpg) | ![Comments page with sentiment filter, search and Reddit links](.github/assets/comments.jpg) |
| **Ask the comments (RAG chat)** | **Each source opens on Reddit** |
| ![Chat answer with cited comments](.github/assets/chat.jpg) | ![Source comment with an Open on Reddit button](.github/assets/citation.jpg) |
| **Landing page** | **Plans** |
| ![Landing page](.github/assets/landing.jpg) | ![Billing page with Free, Premium and Extra plans](.github/assets/billing.jpg) |

## Instructions

### Prerequisites

| Tool           | Version                                                            | Check                    |
| -------------- | ------------------------------------------------------------------ | ------------------------ |
| Docker Engine  | 24+ (rootless works, for example on 42 machines)                   | `docker --version`       |
| Docker Compose | v2 (`docker compose`)                                              | `docker compose version` |
| GNU Make       | any                                                                | `make --version`         |
| OpenSSL        | any version that supports the `openssl` commands in the `Makefile` | `openssl version`        |
| Google Chrome  | latest stable                                                      | —                        |
| Disk space     | about 12 GB free for the images                                    | `df -h`                  |
| Internet       | Reddit, OpenRouter, Stripe test mode, Mailtrap, 42 intra           | —                        |

`make up` uses OpenSSL to make a self-signed certificate in `nginx/cert/` if none exists.

### Setup

```bash
git clone https://github.com/yomazini/ft_transcendence.git ft_transcendence && cd ft_transcendence
cp .env.example .env
```

Fill `.env`. Every `changeme` must get a real value.

| Variable | What |
| --- | --- |
| `NODE_ENV`, `HTTP_PORT`, `DOMAIN_NAME`, `FRONTEND_URL` | `production`, `8080`, `localhost`, `https://localhost:8080` |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `DATABASE_URL`, `POSTGRES_HOST`, `POSTGRES_PORT` | database credentials and the connection string for the services |
| `JWT_SECRET` | a random value, for example `openssl rand -hex 32` |
| `FORTYTWO_CLIENT_ID`, `FORTYTWO_CLIENT_SECRET`, `FORTYTWO_CALLBACK_URL` | from your 42 intra API application; the callback is `https://localhost:8080/api/auth/42/callback` and must match the app's redirect URI |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` | optional: a Google Cloud OAuth client (web application) with the redirect URI `https://localhost:8080/api/auth/google/callback`; leave the first two empty and the Google button says it is not set up |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASS`, `MAIL_FROM` | Mailtrap sandbox SMTP |
| `SECRET_KEY`, `STRIPE_PREMIUM_PRICE_ID`, `STRIPE_EXTRA_PRICE_ID` | Stripe **test** secret key (`sk_test_...`) and the price IDs of the two plans. Required: without a valid key `stripe-cli` is not healthy and auth-svc does not start. The webhook secret is created by `stripe-cli` and stored in Vault |
| `SESSION_COUNT`, `REDDIT_SESSION_1`, `REDDIT_SESSION_2`, `REDDIT_CLIENT_ID_1/2`, `REDDIT_CLIENT_SECRET_1/2` | Reddit sessions for the scraper (both sessions are required); the client IDs are optional |
| `MAX_WORKER`, `POST_LIMIT`, `COMMENTS_LIMIT` | scraper limits, default `5`, `10`, `0` |
| `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, `OPENROUTER_FALLBACK_MODELS` | LLM access for the reports and the RAG answers; default `anthropic/claude-sonnet-5.5` with `google/gemma-4-26b-a4b-it` as fallback (the key must allow Anthropic models) |
| `GRAFANA_ADMIN_USER`, `GRAFANA_ADMIN_PASSWORD` | Grafana login |
| `MINIO_ROOT_USER`, `MINIO_ROOT_PASSWORD`, `MINIO_ACCESS_KEY`, `MINIO_SECRET_KEY`, `MINIO_*` | backup storage |
| `BACKUP_HMAC_KEY`, `BACKUP_PATH`, `BACKUP_CRON`, `LOGIN_FILE` | backup signature key, folder, schedule (default every day at 10:00) |
| `VAULT_ADDR` | `http://vault:8200` |

`.env` is ignored by git. At start, Vault keeps these secrets, and the services read them from Vault.

### Run

```bash
make up          # make the certificate if necessary, then build and start everything
make ps          # every container must be Up / healthy
```

| URL                             | What                                       |
| ------------------------------- | ------------------------------------------ |
| <https://localhost:8080>          | the application                            |
| <https://localhost:8080/api/docs> | API documentation (Swagger)                |
| <https://grafana.localhost:8080>  | Grafana (admin / `GRAFANA_ADMIN_PASSWORD`) |
| <https://status.localhost:8080>   | status page (Gatus)                        |

The certificate is self-signed. Chrome shows a warning one time: click **Advanced → Proceed**.

Other commands: `make down` (stop, keep the data) · `make clean` (stop and delete all data) · `make cleardb` (empty the database) · `make logs s=<service>` · `make exec s=<service>` · `make recover` (restore the database from a backup, see `restore-svc/README_database_recovery.md`).

## Team Information

| Member              | Login    | Role(s)                  | Responsibilities                                                                                              |
| ------------------- | -------- | ------------------------ | ------------------------------------------------------------------------------------------------------------- |
| Youssef Mazini      | ymazini | Tech Lead, Developer, PO | architecture and API contract, gateway-svc, analysis-svc (AI pipeline, RAG), Redis / BullMQ                   |
| El Mehdi El Garouaz | eel-garo | Developer, PM            | auth-svc (accounts, organizations, roles, 42 OAuth, 2FA, GDPR), auth pages, Prometheus + Grafana |
| Ossama Souadi       | osouadi  | Developer                | database schema and migrations, reporting-svc, analytics dashboard, exports, backups and restore, status page |
| Elmadani Babkrani   | ebabkran | Developer                | scraper-svc, nginx + ModSecurity WAF, TLS, Vault, Redis / BullMQ                                                          |
| Hamza Khairi        | hkhairi  | Developer                | frontend base and layout, billing, API key page, legal pages, CI                                              |

## Project Management

- **Organization:** one owner for each service (table above). We started with 2 weeks of learning and planning (July 2026). The first commit is from 2026-08-06. The build took more time than the 8 weeks in our first plan; it continued until November 2026. We had integration days when services had to work together.
- **Tasks:** GitHub Issues (one issue for each feature or fix, assigned to its owner), feature branches, pull requests into `dev` (the branch is protected: a PR and the Gitleaks check are necessary).
- **Reviews:** a teammate reviews each PR before the merge.
- **Git history:** each member commits their own work on their own branches. Commit messages use `type(scope): message` (for example `feat(auth): …`, `fix(compose): …`).
- **Communication:** Discord server (daily messages, screenshots of problems, PR links).
- **Docs:** OpenAPI documentation generated from the code, served by Swagger at `/api/docs`.

## Technical Stack

| Layer         | Technology                                                                                       | Why                                                                                                      |
| ------------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| Frontend      | Next.js (React, TypeScript), Tailwind CSS, shadcn/ui, Recharts, TanStack Query, Socket.IO client | a component framework and fast styling; Query keeps API data in a cache; Socket.IO gives live job status |
| Entry point   | nginx + ModSecurity (OWASP CRS), TLS                                                             | one entry point, HTTPS, a WAF against injections, security headers                                       |
| Gateway       | NestJS                                                                                           | authentication check, rate limit, WebSocket relay, job queue producer, API keys                          |
| Auth          | NestJS, Passport (JWT, 42 OAuth, Google OAuth), argon2, otplib (TOTP), Prisma                    | modules and guards; argon2 is a modern password hash; Google accounts are linked by their account id     |
| Reporting     | NestJS, Prisma                                                                                   | aggregations, exports, scheduled backups                                                                 |
| Scraper       | Python, BullMQ worker                                                                            | Python is good for scraping; the queue keeps it separate from the API                                    |
| Analysis      | FastAPI, VADER, sentence-transformers, OpenRouter LLM (Claude Sonnet, Gemma fallback)            | local sentiment and embeddings; the LLM is used only for the synthesis, and its citations are checked    |
| Database      | **PostgreSQL + pgvector**                                                                        | relational data **and** vector search in one database, with filters for each organization                |
| Queue / cache | Redis (BullMQ, pub/sub)                                                                          | async jobs between services, live events                                                                 |
| Secrets       | HashiCorp Vault (AppRole for each service)                                                       | no secrets in code or images; each service reads only its own secrets                                    |
| Observability | Prometheus, Grafana, postgres / redis / node exporters                                           | metrics, dashboards, alerts                                                                              |
| Status page   | Gatus                                                                                            | health of every service on one page                                                                      |
| Storage       | MinIO                                                                                            | database backups                                                                                         |
| Payments      | `stripe test-mode`  + the Stripe Node library                               | demo of paid plans with the real Stripe API shape and no real money                                      |
| Delivery      | Docker Compose, Make, GitHub Actions (Gitleaks, Docker build)                                    | start with one command; CI checks for secrets and builds the images                                      |


## Database Schema

```
Organization 1 ──< role_and_organization 1 ── 1 User      (role: Admin | Analyst | Viewer; one organization per user)
Organization 1 ──  0..1 ApiKey ── 1 User                 (one API key per organization)
Organization 1 ──  0..1 Subscription                    (plan: Free | Premium | Extra, Stripe subscription)
Organization 1 ──< Job
Organization 1 ──< ActivityLog                           (who did what: logins, 2FA, password, team changes)
User         1 ──< RecoveryCode                          (2FA recovery codes, hashed, single use)
Job          1 ──< SubJob                                (pages of one scraping run)
Job          1 ──< Comments ──< Comments (replies)       (text, upvotes, sentiment_score, embedding vector(384))
Job          1 ──< Report                                (swot JSON, blue_ocean JSON, sentiment_score)
Backups                                                  (backup files and their status)
```

| Table                   | Key fields (type)                                                                                                                                                                                  |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Organization`          | `id` (uuid), `name` (text), `description` (varchar 200), `stripeCustomerId?` (unique), `created_at`                                                                                                                              |
| `User`                  | `id` (uuid), `email` (unique), `password` (argon2 hash), `two_factor_secret?`, `is_2fa_enabled`, `google_id?` (unique), `created_at`                                                                                      |
| `role_and_organization` | `id`, `user_id` (**unique**: a user is in one organization), `org_id`, `role` (enum)                                                                                                               |
| `ApiKey`                | `id`, `org_id` (unique), `user_id` (unique), `key_hash` (unique), `prefix`, `label?`, `active`, `created_at`, `last_used_at?`, `revoked_at?`                                                       |
| `Subscription`          | `id`, `organizationId` (unique), `plan` (enum Free / Premium / Extra), `status`, `stripePriceId`, `stripeSubscriptionId` (unique), `startDate`, `endDate`, `createdAt`, `updatedAt` |
| `Job`                   | `id`, `org_id`, `name`, `target`, `mode` (Keyword / Subreddit / Post / User), `status` (Queued / Scraping / Running / Done / Failed), `customer_persona?` (JSON), `created_at` |
| `SubJob`                | `id`, `job_id`, `next_id?` (unique), `url`, `data?` (JSON), `created_at`                                                                                                                           |
| `Comments`              | `id`, `job_id`, `reddit_id`, `hash` (varchar 64), `text`, `author?`, `permalink?` (Reddit link), `upvotes` (int), `sentiment_score?` (float), `parent_id?`, `embedding?` (pgvector), `created_at`, `updated_at`                |
| `Report`                | `id`, `job_id`, `swot` (JSON), `blue_ocean` (JSON), `sentiment_score?` (float), `conclusion?`, `created_at`                                                                                        |
| `Backups`               | `id`, `fileName`, `filePath`, `s3Key?`, `fileSize?`, `status` (IN_PROGRESS / SUCCESS / FAILED / RESTORED), `errorMessage?`, `created_at`                                                           |
| `RecoveryCode`          | `id`, `user_id`, `code_hash` (SHA-256), `used_at?`, `created_at`; unique (`user_id`, `code_hash`)                                                                                              |
| `ActivityLog`           | `id`, `org_id`, `user_id?`, `email`, `action`, `detail?` (varchar 300), `created_at`; index (`org_id`, `created_at`)                                                                              |

When an organization is deleted, its memberships, API key, subscription, activity log, jobs, sub-jobs, comments and reports are also deleted (cascade). Every query on organization data uses the `org_id` from the verified token, never from the request.

## Features List

| Feature                          | What it does                                                                                                                          | Who                                           |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| Signup / login / logout          | email + password (argon2), JWT for 1 h, logout ends every session of the user                                                         | Mehdi                                         |
| 42 OAuth                         | login with the 42 intra; the first login asks for an organization and a password                                                      | Mehdi                                         |
| 2FA (TOTP)                       | enable with a QR code, code at login, disable with a code                                                                             | Mehdi                                         |
| Organizations and members        | create at signup, edit, delete, invite by email, change roles, remove members                                                         | Mehdi                                         |
| Account settings                 | change password, change email (the current password is necessary)                                                                     | Mehdi                                         |
| Password reset                   | email link                                                                                                                            | Mehdi                                         |
| GDPR                             | export my data, delete my account, confirmation emails                                                                                | Mehdi                                         |
| Auth pages                       | login, register, 2FA, reset, invite, 42 completion                                                                                    | Mehdi                                         |
| API gateway                      | one API entry, JWT and API key check, rate limit, proxy to auth                                                                       | Youssef                                       |
| Jobs and live status             | create jobs; the status goes over WebSocket only to the organization                                                                  | Youssef, Madani                               |
| Reddit scraper                   | 4 modes (keyword, subreddit, post, user), sub-jobs, retries                                                                           | Madani                                        |
| Analysis pipeline                | sentiment, embeddings, SWOT and Blue Ocean with the LLM                                                                               | Youssef                                       |
| RAG chat                         | questions about the comments of a job, answers with citations                                                                         | Youssef                                       |
| Analytics dashboard and reports  | charts, date range and sentiment filters, SWOT cards, report viewer                                                                   | Ossama                                        |
| Export                           | report as CSV, XLSX, JSON                                                                                                             | Ossama                                        |
| Backups and restore              | daily `pg_dump` signed with HMAC, kept in MinIO; `make recover` restores a backup                                                     | Ossama                                        |
| Status page                      | Gatus checks every service                                                                                                            | Ossama                                        |
| WAF and TLS                      | ModSecurity + OWASP rules in nginx, HTTPS, security headers                                                                           | Madani                                        |
| Secrets                          | Vault production mode, AppRole for each service                                                                                       | Madani                                        |
| Monitoring                       | Prometheus, exporters, 8 Grafana dashboards, 5 alert rules                                                                            | Mehdi (`/metrics` in each service: its owner) |
| API documentation                | Swagger UI                                                                                                                            | Mehdi, Youssef                                |
| API keys                         | an Admin makes or revokes the API key of the organization                                                                             | Hamza (page), Youssef (gateway), Mehdi (auth) |
| Billing                          | Free / Premium / Extra plans, checkout with `stripe test-mode`, payment history, cancel; Admin only; the member limit is checked at invite | Hamza (feature), Mehdi (integration, limits)  |
| Privacy Policy, Terms of Service | public pages, links in the footer, a checkbox at signup                                                                               | Hamza                                         |
| Google OAuth                     | optional login with Google, same flow as 42; only verified emails; accounts linked by Google account id                               | Mehdi                                         |
| 2FA recovery codes               | 8 single-use codes (hashed), sign in with one if the phone is lost, regenerate with a 2FA code, email when one is used                 | Mehdi                                         |
| Activity log                     | logins, failed logins, 2FA, password, email, invites and role changes; Admins see the organization log, users see their own           | Mehdi                                         |
| Comments page                    | all comments of a job with sentiment filter, search, sort, 25 per page, split bar, CSV export (spreadsheet-formula safe)               | Mehdi                                         |
| Reddit links                     | the scraper saves each permalink; chat sources and comments open the original on Reddit                                               | Mehdi                                         |
| Cited reports                    | Claude Sonnet by default; points whose citations do not exist and duplicate points are removed; a cut-off answer uses the fallback      | Mehdi                                         |
| Copy as Markdown                 | copy a report in one click to paste in Notion, Slack or a document                                                                    | Mehdi                                         |
| Rate limit                       | nginx: 30 API requests per minute per IP, burst 40; a rate-limited user stays signed in                                               | Mehdi                                         |

## Modules

### Claimed modules

| Module (subject words)                                                           | Type  | Pts | Why we chose it                                        | How we made it                                                                                             | Who           |
| -------------------------------------------------------------------------------- | ----- | --- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- | ------------- |
| Use a framework for both the frontend and backend                                | Major | 2   | the product needs a rich UI and many APIs              | Next.js; NestJS + FastAPI                                                                                  | all           |
| An organization system                                                           | Major | 2   | B2B tool: data belongs to a workspace                  | create / edit / delete organization, add / remove members, isolation for each organization                 | Mehdi         |
| Advanced permissions system                                                      | Major | 2   | some users run jobs, other users only read             | Admin / Analyst / Viewer, user CRUD by Admin, guards, UI changes for each role                             | Mehdi, Youssef, Madani        |
| Real-time features (WebSockets)                                                  | Major | 2   | the job status changes while the user looks            | Socket.IO, Redis pub/sub, a room for each organization, reconnection                                       | Youssef, Madani       |
| Complete RAG system                                                              | Major | 2   | main feature: ask questions about the collected data   | pgvector similarity search + LLM answers with citations                                                    | Youssef       |
| WAF / ModSecurity (hardened) + HashiCorp Vault                                   | Major | 2   | public entry point and many API keys                   | nginx ModSecurity CRS; Vault AppRole and a policy for each service                                         | Madani        |
| Monitoring system with Prometheus and Grafana                                    | Major | 2   | 10+ containers to watch                                | exporters, `/metrics`, provisioned dashboards, alert rules, Grafana login                                  | Mehdi         |
| A public API with a secured API key, rate limiting and documentation                | Major | 2   | customers can use their data from their own tools      | API key per organization (hashed), nginx rate limit (429), Swagger at `/api/docs`; GET / POST / PUT / DELETE `/api/jobs`, `/api/reports/:id`, `/api/rag/query` | Youssef, Mehdi, Hamza, Madani |
| Advanced analytics dashboard with data visualization                             | Major | 2   | users must see the trends in the data                  | Recharts line / bar / pie charts, live updates, CSV / XLSX / JSON export, date range and sentiment filters | Ossama        |
| Remote authentication with OAuth 2.0                                             | Minor | 1   | students log in with 42                                | Passport 42 strategy                                                                                       | Mehdi         |
| Complete 2FA system                                                              | Minor | 1   | protect Admin accounts                                 | TOTP (otplib), QR code setup, code at login and at 42 login, disable with a code                           | Mehdi         |
| Use an ORM for the database                                                      | Minor | 1   | typed queries, migrations                              | Prisma (reporting-svc owns the migrations)                                                                 | Ossama, Mehdi |
| GDPR compliance features                                                         | Minor | 1   | users own their data                                   | export my data, delete with password confirmation, confirmation emails                                     | Mehdi         |
| Sentiment analysis for user-generated content                                    | Minor | 1   | sentiment trends for each job                          | VADER on each comment, average for each report                                                             | Youssef       |
| Health check and status page system with automated backups and disaster recovery | Minor | 1   | the team must see failures and recover data            | Gatus status page, Docker health checks, daily backups to MinIO, `make recover`                            | Ossama        |

### Point calculation

|                                               | Count      | Points      |
| --------------------------------------------- | ---------- | ----------- |
| Major modules                                 | 9 × 2      | 18          |
| Minor modules                                 | 6 × 1      | 6           |
| **Total claimed**                             | 15 modules | **24**      |
| Necessary to pass                             |            | 14          |
| Bonus (only if the mandatory part is perfect) | 24 − 14    | 10 (max 25) |

**Modules of choice:** none. All modules above are from the subject's list.

## Individual Contributions

- **Youssef**: gateway (routing, JWT and API key check, rate limit, WebSocket rooms, auth proxy), analysis-svc (sentiment, embeddings, LLM synthesis with fallbacks, RAG), BullMQ pipeline, Vault wiring for gateway / analysis, `/metrics` for both. _Challenge:_ free LLM models returned 404 / 429 → a list of fallback models and a built-in report.
- **Mehdi**: auth-svc from start to end (signup, login, logout denylist, 42 OAuth, 2FA, organizations, members, invites, roles, password flows, GDPR, Swagger), auth and settings pages, Prometheus + Grafana module, branch integration. _Challenge:_ guard order in NestJS (an interceptor did not count 401 errors → a middleware). After the evaluation: Google OAuth, 2FA recovery codes, activity log, comments page, Reddit links, cited reports with Claude Sonnet, nginx rate limit, RedditLens rebrand.
- **Ossama**: PostgreSQL schema and migrations (pgvector), reporting-svc (reports, exports, backups with HMAC to MinIO, restore), analytics dashboard and report UI, status page.
- **Madani**: Reddit scraper (4 modes: post, keyword, subreddit, user), nginx + ModSecurity WAF, TLS, Vault production mode (auto-unseal, AppRole and a policy for each service, secret rotation).
- **Hamza**: frontend base (Next.js layout, components, theme), billing with `stripe test-mode`, API key page, legal pages.

## Resources

- Subject (`en.subject.pdf`) and evaluation sheet: ft_transcendence project page on the 42 intra.
- NestJS: <https://docs.nestjs.com> · FastAPI: <https://fastapi.tiangolo.com> · Next.js: <https://nextjs.org/docs>
- Prisma: <https://www.prisma.io/docs> · PostgreSQL: <https://www.postgresql.org/docs/17/> · pgvector: <https://github.com/pgvector/pgvector>
- BullMQ: <https://docs.bullmq.io> · Socket.IO: <https://socket.io/docs/v4/>
- OWASP API Security Top 10: <https://owasp.org/API-Security/> · ModSecurity CRS: <https://coreruleset.org>
- HashiCorp Vault: <https://developer.hashicorp.com/vault/docs>
- Prometheus: <https://prometheus.io/docs> · Grafana: <https://grafana.com/docs/grafana/latest/> · Gatus: <https://github.com/TwiN/gatus>
- Stripe API: <https://docs.stripe.com/api>
- VADER: <https://github.com/cjhutto/vaderSentiment> · sentence-transformers: <https://www.sbert.net>

### How AI was used

We used AI as a learning aid: it explained concepts, suggested what to read first, discussed best practices with us and helped us find gaps in our knowledge. This covered NestJS, FastAPI, Prometheus, Vault and Docker. AI also helped us correct some wrong information we had, and we used it to write the prompt skills in `analysis-svc/skills/` (SWOT, Blue Ocean, RAG follow-up, data sufficiency, feature suggestions) that the analysis service sends to the LLM, and this `README.md` file.

## Contact

Questions, bugs or ideas: open an issue on <https://github.com/yomazini/ft_transcendence/issues>.
