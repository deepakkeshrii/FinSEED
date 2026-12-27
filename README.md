# FinSEED

FinSEED is a full-stack financial learning and paper-trading platform for the Indian market.
It combines structured education, knowledge assessments, virtual portfolio tools, and simulated
trading in one application. No real money or real brokerage orders are used.

## Features

- Learning Academy with lessons and progress tracking
- Beginner, intermediate, and advanced knowledge assessments
- Stock explorer with historical and curated market data
- Virtual wallet and simulated trading workflows
- Investment portfolio and contribution simulations
- Trading journal and practical challenges
- Learning dashboard with independent progress indicators
- NestJS API, PostgreSQL persistence, and real-time WebSocket support

## Technology Stack

| Area | Technology |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Bootstrap 5, SCSS |
| Backend | NestJS, Node.js, TypeScript |
| Database | PostgreSQL 16, TypeORM |
| Charts | TradingView Lightweight Charts |
| Testing | Vitest |
| Repository layout | npm workspaces monorepo |

## Project Structure

```text
apps/
  api/          NestJS REST API and WebSocket server
  web/          Next.js user interface
packages/
  content/      Education content and domain data
  financial-calc/ Financial calculation utilities
  shared-types/ Shared TypeScript types
```

## Prerequisites

- Node.js 24 or newer
- npm 11 or newer
- PostgreSQL 16
- Docker Desktop (optional)

## Local Setup

### 1. Install dependencies

```powershell
npm install
```

### 2. Configure PostgreSQL

Create a local role and database named `finseed`:

```sql
CREATE ROLE finseed WITH LOGIN PASSWORD 'finseed';
CREATE DATABASE finseed OWNER finseed;
```

For a containerized database, Docker Compose can start PostgreSQL:

```powershell
docker compose up -d
```

### 3. Configure environment variables

```powershell
Copy-Item apps/api/.env.example apps/api/.env
Copy-Item apps/web/.env.example apps/web/.env
```

Set a unique JWT secret in `apps/api/.env`. The API uses this database connection by default:

```text
postgresql://finseed:finseed@localhost:5432/finseed
```

Do not commit real credentials or `.env` files.

### 4. Create the database schema

```powershell
npm run migration:generate --workspace apps/api -- src/database/migrations/InitialSchema
npm run migration:run --workspace apps/api
```

Use the generate command only after entity changes. The generated migration is committed and
`migration:run` applies pending migrations.

### 5. Start the application

Run each process in a separate terminal:

```powershell
npm run dev:api
```

```powershell
npm run dev:web
```

- Web: http://localhost:3001
- API: http://localhost:3000

## Quality Checks

```powershell
npm run build
npm test
npm run lint
```

## Data and Security

- The platform is educational and does not execute real trades.
- Market data labels must clearly distinguish historical, curated, live, or simulated values.
- Passwords and refresh credentials must be stored securely.
- `.env` files and private keys are excluded from version control.
- Local database credentials in this repository are development defaults only.

## License

License not specified yet.
