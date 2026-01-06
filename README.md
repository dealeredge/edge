# DealerEdge

A warranty claims management platform that helps automotive dealerships streamline their warranty claim submissions to OEM portals.

## Overview

DealerEdge enables automotive dealerships to:
- **Manage** warranty claims from a centralized dashboard
- **Automate** claim submissions to OEM portals (Stellantis, Ford, GM)
- **Track** claim status and history across all brands
- **Integrate** with DMS systems for seamless data flow
- **Collaborate** with comments and attachments on claims

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backoffice** | React 18 + Vite + TypeScript + Material-UI + Refine.dev |
| **Backend** | NestJS + TypeScript |
| **Database** | PostgreSQL + Prisma ORM |
| **Cache/Queue** | Redis + Bull |
| **Authentication** | JWT + Passport |
| **Email** | Handlebars templates + SMTP |
| **Storage** | MinIO (S3-compatible) |
| **Browser Extension** | WXT + React + TypeScript |
| **Monorepo** | Turbo + npm workspaces |

## Project Structure

```
dealeredge/
├── apps/
│   ├── api/           # NestJS backend API (port 8080)
│   ├── backoffice/    # React admin dashboard (port 5173)
│   └── extension/     # Chrome/Firefox browser extension
├── packages/
│   ├── shared/        # Shared types, constants, utilities
│   ├── theme/         # Design tokens & MUI theme
│   └── ui/            # Shared UI components
├── docker-compose.yml
├── turbo.json
└── package.json
```

## Prerequisites

- **Node.js** >= 20.18.0
- **npm** >= 10.2.0
- **Docker** and **Docker Compose** (for PostgreSQL, Redis, and SMTP)

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Database Services

```bash
npm run docker
```

This starts:
- **PostgreSQL** on port 5434 (user: `dev`, password: `dev`, database: `dealeredge`)
- **Redis** on port 6382
- **SMTP4Dev** on port 8026 (web UI) and port 2525 (SMTP)
- **MinIO** on port 9002 (API) and port 9003 (console)

### 3. Configure Environment

```bash
cp apps/api/.env.example apps/api/.env
```

Edit `apps/api/.env` and set your values:

```env
# Database
DATABASE_URL=postgresql://dev:dev@localhost:5434/dealeredge

# Redis
REDIS_HOST=localhost
REDIS_PORT=6382

# Authentication
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRATION=7d

# Server
PORT=8080
NODE_ENV=development

# Email (SMTP4Dev for development)
SMTP_HOST=localhost
SMTP_PORT=2525
SMTP_FROM=noreply@dealeredge.com

# Storage (MinIO)
MINIO_ENDPOINT=localhost
MINIO_PORT=9002
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=dealeredge
```

### 4. Setup Database

```bash
# Generate Prisma client
npm run db:generate

# Run database migrations
npm run db:migrate
```

### 5. Start Development Servers

```bash
npm run dev
```

This starts all apps in development mode:
- **API**: http://localhost:8080
- **Backoffice**: http://localhost:5173
- **Extension**: Development build with hot reload

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start all apps in development mode |
| `npm run build` | Build all apps for production |
| `npm run lint` | Run ESLint across all apps |
| `npm run typecheck` | Run TypeScript type checking |
| `npm run test` | Run tests across all apps |
| `npm run format` | Format code with Prettier |
| `npm run clean` | Clean build artifacts |
| `npm run docker` | Start Docker services |
| `npm run docker:down` | Stop Docker services |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:migrate` | Run database migrations |
| `npm run db:studio` | Open Prisma Studio (database GUI) |

## Running Individual Apps

```bash
# API only
npm run dev --workspace=@dealeredge/api

# Backoffice only
npm run dev --workspace=@dealeredge/backoffice

# Extension only
npm run dev --workspace=@dealeredge/extension

# Extension for Firefox
npm run dev:firefox --workspace=@dealeredge/extension
```

## Database Management

```bash
# Open Prisma Studio (visual database browser)
npm run db:studio

# Create a new migration
cd apps/api && npx prisma migrate dev --name your_migration_name

# Reset database (caution: deletes all data)
cd apps/api && npx prisma migrate reset
```

## Docker Services

```bash
# Start services
npm run docker

# Stop services
npm run docker:down

# View logs
docker compose logs -f

# Reset database (removes volumes)
docker compose down -v
```

## Browser Extension

The browser extension automates warranty claim submissions to OEM portals.

### Building the Extension

```bash
# Build for Chrome
npm run build --workspace=@dealeredge/extension

# Build for Firefox
npm run build:firefox --workspace=@dealeredge/extension

# Create distribution zip
npm run zip --workspace=@dealeredge/extension
```

### Loading the Extension

1. Build the extension: `npm run build --workspace=@dealeredge/extension`
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked"
5. Select `apps/extension/.output/chrome-mv3`

### Supported OEM Portals

- **Stellantis DealerConnect**: Chrysler, Dodge, Jeep, Ram
- **Ford CRM**: (Planned)
- **GM DealerWorld**: (Planned)

## Features

- User authentication (signup/login with JWT)
- Role-based access control (Super Admin, Staff, Dealership Owner, Dealership Staff)
- Dealership management
- OEM connection configuration
- Warranty claim management
- Claim status workflow (Pending → In Progress → Approved/Rejected)
- Comments and attachments on claims
- Notification system (in-app, email)
- DMS integration support
- Browser extension for automated OEM portal submissions
- Report generation

## API Endpoints

The API runs on `http://localhost:8080` with the following main routes:

- `POST /auth/signup` - Create account
- `POST /auth/login` - Login
- `GET /users` - List users
- `GET /dealerships` - List dealerships
- `GET /claims` - List warranty claims
- `POST /claims` - Create a claim
- `GET /claims/:id` - Get claim details
- `PATCH /claims/:id/status` - Update claim status
- `GET /oem-connections` - List OEM connections
- `GET /notifications` - Get user notifications

## Packages

### @dealeredge/shared

Shared types, constants, and utilities used across all apps.

```typescript
import { ClaimStatus, UserRole, ClaimData } from '@dealeredge/shared';
```

### @dealeredge/theme

MUI theme configuration with design tokens.

```typescript
import { ThemeProvider, createAppTheme } from '@dealeredge/theme';
```

### @dealeredge/ui

Shared React UI components.

```typescript
import { StatCard, StatusBadge, EmptyState } from '@dealeredge/ui';
```

## License

Proprietary - All rights reserved
