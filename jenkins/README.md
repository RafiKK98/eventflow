# EventFlow Jenkins CI Guide (Native Windows)

Jenkins runs **natively on Windows** at `C:\Jenkins` (`http://localhost:8080`). No local Docker installation is required.

## Prerequisites Verified in M0

- Windows Service `Jenkins`: **Running (Automatic)**
- HTTP endpoint `http://localhost:8080/login`: **200 OK**
- Installed tools available to the Jenkins agent: Git, Node.js (`26.13.1`), pnpm (`12.25.1`)

## Pipeline Stages (`Jenkinsfile`)

All stages use `powershell` steps (never Bash/sh syntax):

1. **Checkout** — Checks out the repository from Git.
2. **Toolchain Check** — Logs `node -v`, `pnpm -v`, and `git --version`.
3. **Install Dependencies** — Runs `pnpm install --frozen-lockfile`.
4. **Lint** — Runs `pnpm lint`.
5. **Format Check** — Runs `pnpm format:check`.
6. **TypeScript Check** — Runs `pnpm typecheck`.
7. **Unit & Component Tests** — Runs `pnpm test:run`.
8. **Database Migration Validation** — Runs `pnpm db:check` to verify Drizzle schema/migration snapshot consistency.
9. **Production Build** — Runs `pnpm build`.

## Setting Up the EventFlow Job in Jenkins

1. Open `http://localhost:8080` and sign in.
2. Click **New Item** → Name: `eventflow-ci` → Type: **Pipeline** → **OK**.
3. Under **Pipeline**:
   - Definition: **Pipeline script from SCM**
   - SCM: **Git**
   - Repository URL: your GitHub repository URL (or local path `c:\codes\eventflow` for initial local validation)
   - Branch Specifier: `*/main`
   - Script Path: `Jenkinsfile`
4. Click **Save** and then **Build Now**.

## Credentials (for future live DB integration tests)

Do **not** hardcode credentials in `Jenkinsfile`. When adding live Neon test-branch checks or RabbitMQ integration tests:

- Store `DATABASE_URL_UNPOOLED` (pointing to a **dedicated test branch**, never dev/production) as a Jenkins **Secret text** credential.
- Bind it with `withCredentials([string(credentialsId: 'eventflow-test-db-unpooled', variable: 'DATABASE_URL_UNPOOLED')])`.
- Store `RABBITMQ_URL` (pointing to the `eventflow_test` vhost) as a Jenkins **Secret text** credential.

## Recommended Jenkins Plugins

- Pipeline (`workflow-aggregator`)
- Git (`git`)
- Timestamper (`timestamper`)
- Credentials Binding (`credentials-binding`)
- PowerShell (`powershell`)
