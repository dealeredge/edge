# DealerEdge Infrastructure

Digital Ocean App Platform deployment configuration for DealerEdge.

## Architecture

```mermaid
graph TB
    subgraph "GitHub"
        GH[BlackBoxVision/dealeredge-claims-management]
    end

    subgraph "Production Environment"
        direction TB

        subgraph "Apps"
            FP[Frontend<br/>app.dealeredge.io]
            AP[API<br/>api.dealeredge.io]
        end

        subgraph "Managed Services"
            PGP[(PostgreSQL 17)]
            VKP[(Valkey 8)]
        end

        SPP[(Spaces + CDN<br/>storage.dealeredge.io)]
    end

    subgraph "Testing Environment"
        direction TB

        subgraph "Apps "
            FT[Frontend<br/>app.testing.dealeredge.io]
            AT[API<br/>api.testing.dealeredge.io]
        end

        subgraph "Managed Services "
            PGT[(PostgreSQL 17)]
            VKT[(Valkey 8)]
        end

        SPT[(Spaces + CDN<br/>storage.testing.dealeredge.io)]
    end

    subgraph "External Services"
        SMTP[SMTP Server]
        MR[Motive Retail API]
    end

    %% GitHub deployments
    GH -->|main branch| FP
    GH -->|main branch| AP
    GH -->|testing branch| FT
    GH -->|testing branch| AT

    %% Production connections
    FP -->|REST API| AP
    AP --> PGP
    AP --> VKP
    AP --> SPP

    %% Testing connections
    FT -->|REST API| AT
    AT --> PGT
    AT --> VKT
    AT --> SPT

    %% External services
    AP --> SMTP
    AP --> MR
    AT --> SMTP
    AT --> MR
```

## Components

| Component | Type | Purpose |
|-----------|------|---------|
| Frontend | Static Site | React SPA backoffice |
| API | Web Service | NestJS REST API |
| PostgreSQL | Managed DB | Primary database |
| Valkey | Managed Cache | Redis-compatible cache/queues |
| Spaces | Object Storage | File uploads (S3-compatible) |

## Environments

| Environment | Branch | Frontend Domain | API Domain | Storage Domain |
|-------------|--------|-----------------|------------|----------------|
| Production | `main` | `app.dealeredge.io` | `api.dealeredge.io` | `storage.dealeredge.io` |
| Testing | `testing` | `app.testing.dealeredge.io` | `api.testing.dealeredge.io` | `storage.testing.dealeredge.io` |

## Setup Guide

### Prerequisites

1. Install doctl CLI: `brew install doctl`
2. Authenticate: `doctl auth init`
3. Create Spaces API key in DO Console

### DO Projects

Resources are organized into two DO Projects:

| Project | Resources |
|---------|-----------|
| **Testing** | Testing apps, databases, and spaces |
| **Production** | Production apps, databases, and spaces |

After creating resources, assign them to the correct project:

```bash
# List projects to get IDs
doctl projects list

# Assign resources to production project
doctl projects resources assign <production-project-id> \
  --resource=do:app:<app-id> \
  --resource=do:dbaas:<db-id>
```

### Deploy Testing Environment

```bash
# 1. Create Spaces bucket
doctl compute space create dealeredge-files-testing --region nyc3

# 2. Create PostgreSQL database
doctl databases create dealeredge-db-testing --engine pg --version 17 --size db-s-1vcpu-1gb --region nyc3 --num-nodes 1

# 3. Create Valkey database
doctl databases create dealeredge-valkey-testing --engine valkey --version 8 --size db-s-1vcpu-1gb --region nyc3 --num-nodes 1

# 4. Deploy API
doctl apps create --spec deploy/testing/api.yaml

# 5. Deploy Frontend
doctl apps create --spec deploy/testing/backoffice.yaml

# 6. Configure DNS (add CNAME records)
# app.testing.dealeredge.io -> <frontend-app>.ondigitalocean.app
# api.testing.dealeredge.io -> <api-app>.ondigitalocean.app

# 7. Set secrets in DO Console (including database connection details)
# 8. Run database migrations and seed (see "Database Setup" section below)
```

### Deploy Production Environment

```bash
# 1. Create Spaces bucket
doctl compute space create dealeredge-files-production --region nyc3

# 2. Create PostgreSQL database
doctl databases create dealeredge-db-production --engine pg --version 17 --size db-s-1vcpu-1gb --region nyc3 --num-nodes 1

# 3. Create Valkey database
doctl databases create dealeredge-valkey-production --engine valkey --version 8 --size db-s-1vcpu-1gb --region nyc3 --num-nodes 1

# 4. Deploy API
doctl apps create --spec deploy/production/api.yaml

# 5. Deploy Frontend
doctl apps create --spec deploy/production/backoffice.yaml

# 6. Configure DNS
# app.dealeredge.io -> <frontend-app>.ondigitalocean.app
# api.dealeredge.io -> <api-app>.ondigitalocean.app

# 7. Set secrets in DO Console (including database connection details)
# 8. Run database migrations and seed (see "Database Setup" section below)
```

## Database Setup

After creating the managed PostgreSQL databases, you need to retrieve connection strings, run migrations, and seed initial data. All commands below are run from the **repository root**.

### 1. Get Database Connection URLs

Use `doctl` to retrieve the connection URI for each managed database:

```bash
# List all managed databases to find their IDs
doctl databases list --format ID,Name,Engine,Region

# Get the connection URI for a specific database
doctl databases connection <database-id> --format URI --no-header
```

Example output:

```
postgresql://doadmin:<password>@dealeredge-db-testing-do-user-XXXXX-0.j.db.ondigitalocean.com:25060/defaultdb?sslmode=require
```

This URI is the value you set for the `DATABASE_URL` secret in DigitalOcean App Platform.

### 2. Run Migrations

Prisma migrations are tracked in `apps/api/prisma/migrations/`. Use `prisma migrate deploy` to apply pending migrations to remote databases. This command only applies existing migration files and is safe for production use.

```bash
# Deploy migrations to testing
DATABASE_URL="<testing-database-url>" npx prisma migrate deploy

# Deploy migrations to production
DATABASE_URL="<production-database-url>" npx prisma migrate deploy
```

> **Note**: Always use `prisma migrate deploy` for remote/production databases. Never use `prisma migrate dev` against remote databases as it can reset data.

### 3. Seed Initial Data

The seed script creates the base data required for the application to function (OEMs, DMS providers, roles, and initial users). It uses upsert logic, so it is safe to run multiple times.

```bash
# Seed testing database
DATABASE_URL="<testing-database-url>" npx prisma db seed

# Seed production database
DATABASE_URL="<production-database-url>" npx prisma db seed
```

### Quick Reference: Full Database Setup

Combining all steps for a fresh environment setup:

```bash
# 1. Get the database ID
doctl databases list --format ID,Name

# 2. Get the connection URI
DATABASE_URL=$(doctl databases connection <database-id> --format URI --no-header)

# 3. Apply migrations
DATABASE_URL="$DATABASE_URL" npx prisma migrate deploy

# 4. Seed the database
DATABASE_URL="$DATABASE_URL" npx prisma db seed
```

### Creating New Migrations

When the Prisma schema changes, create a new migration locally:

```bash
# Generate a new migration (requires a running local database)
npx prisma migrate dev --name <migration-name>
```

Commit the generated migration file in `apps/api/prisma/migrations/`, then deploy it to remote databases using `prisma migrate deploy`.

## Required Secrets

Set these in DO Console after deployment:

| Secret | Description |
|--------|-------------|
| `DATABASE_URL` | PostgreSQL connection string (from managed database) |
| `JWT_SECRET` | Auth token signing key (generate with `openssl rand -hex 32`) |
| `REDIS_HOST` | Valkey host (from managed database) |
| `REDIS_PORT` | Valkey port (from managed database) |
| `REDIS_USERNAME` | Valkey username (from managed database) |
| `REDIS_PASSWORD` | Valkey password (from managed database) |
| `S3_ACCESS_KEY_ID` | Spaces access key |
| `S3_SECRET_ACCESS_KEY` | Spaces secret key |
| `S3_ENDPOINT` | `https://nyc3.digitaloceanspaces.com` |
| `S3_BUCKET_NAME` | `dealeredge-files-{environment}` |
| `FRONTEND_URL` | Frontend domain URL |
| `MOTIVE_RETAIL_APP_ID` | External API credentials |
| `MOTIVE_RETAIL_SECRET_KEY` | External API credentials |
| `SMTP_HOST` | Email server host |
| `SMTP_PORT` | Email server port |
| `SMTP_FROM` | Sender email address |

> **Note**: Get database connection details from DO Console > Databases > Select database > Connection Details

## DNS Configuration

Add CNAME records in your DNS provider for `dealeredge.io`:

| Record | Type | Value |
|--------|------|-------|
| `app` | CNAME | `dealeredge-frontend-production.ondigitalocean.app` |
| `api` | CNAME | `dealeredge-api-production.ondigitalocean.app` |
| `app.testing` | CNAME | `dealeredge-frontend-testing.ondigitalocean.app` |
| `api.testing` | CNAME | `dealeredge-api-testing.ondigitalocean.app` |
| `storage` | CNAME | `dealeredge-files-production.nyc3.cdn.digitaloceanspaces.com` |
| `storage.testing` | CNAME | `dealeredge-files-testing.nyc3.cdn.digitaloceanspaces.com` |

> **Note**: After deployment, DO will provide the exact CNAME target. SSL certificates are auto-provisioned.

## Spaces CDN Configuration

Enable CDN and custom subdomain for each Spaces bucket:

### Via DO Console

1. Go to **Spaces** > Select bucket
2. Click **Settings** > **CDN**
3. Enable **CDN**
4. Add custom subdomain (e.g., `storage.dealeredge.io`)
5. DO will provide the CNAME target for DNS configuration

### Configuration

| Environment | Bucket | CDN Endpoint | Custom Domain |
|-------------|--------|--------------|---------------|
| Production | `dealeredge-files-production` | `dealeredge-files-production.nyc3.cdn.digitaloceanspaces.com` | `storage.dealeredge.io` |
| Testing | `dealeredge-files-testing` | `dealeredge-files-testing.nyc3.cdn.digitaloceanspaces.com` | `storage.testing.dealeredge.io` |

### API Environment Variables

When using CDN with custom domain, update the S3 endpoint:

| Environment | `S3_ENDPOINT` Value |
|-------------|---------------------|
| Production | `https://storage.dealeredge.io` |
| Testing | `https://storage.testing.dealeredge.io` |

> **Benefits**: CDN provides edge caching, faster global delivery, and cleaner URLs for file access.

## Useful Commands

```bash
# List apps
doctl apps list

# Get app info
doctl apps get <app-id>

# View logs
doctl apps logs <app-id>

# Update app from spec
doctl apps update <app-id> --spec deploy/<env>/<spec>.yaml

# Run console command (for migrations)
doctl apps console <app-id>

# Export current app spec
doctl apps spec get <app-id> > exported-spec.yaml
```

## Monorepo Build Configuration

This project is a monorepo with multiple workspaces. The API deployment requires special npm configuration to build correctly on DigitalOcean App Platform.

### Required Environment Variables for Build

The following environment variables are set in the API spec files to handle monorepo-specific build issues:

| Variable | Value | Purpose |
|----------|-------|---------|
| `NPM_CONFIG_IGNORE_SCRIPTS` | `true` | Prevents npm from running `postinstall` scripts from other workspaces (e.g., `wxt prepare` in the extension package) |
| `NPM_CONFIG_PRODUCTION` | `false` | Prevents the Heroku buildpack from pruning devDependencies, which are needed for build tools (`nest`, `prisma`) |

### Build Command Explanation

The API build command is:

```bash
npm ci && npm run prisma:generate -w @dealeredge/api && npm run build -w @dealeredge/api
```

1. **`npm ci`** - Clean install of all dependencies
2. **`npm run prisma:generate -w @dealeredge/api`** - Generate Prisma client (required before TypeScript compilation since `@prisma/client` types are generated)
3. **`npm run build -w @dealeredge/api`** - Run NestJS build for the API workspace

### Why These Settings Are Needed

When `npm ci` runs in a monorepo:
- It installs dependencies for **all workspaces**, not just the target
- It runs `postinstall` scripts for all packages
- The `extension` workspace has `"postinstall": "wxt prepare"` which fails because `wxt` is a devDependency and `NODE_ENV=production` prevents devDependency installation

The DigitalOcean Heroku buildpack also runs a "Pruning devDependencies" step after install, which:
- Removes packages like `@nestjs/cli` and `prisma`
- Triggers postinstall scripts again, causing the same `wxt: not found` error

Setting `NPM_CONFIG_IGNORE_SCRIPTS=true` prevents all lifecycle scripts from running, and `NPM_CONFIG_PRODUCTION=false` prevents the prune step from removing build tools.

### Setting Secrets via doctl

Secrets with `scope: RUN_TIME` and `type: SECRET` need values set in DigitalOcean. To set them:

1. **Generate a secret** (e.g., JWT_SECRET):
   ```bash
   openssl rand -base64 64
   ```

2. **Update the spec file temporarily** with the value, update the app, then remove from file:
   ```bash
   # Edit spec to add value, then:
   doctl apps update <app-id> --spec deploy/<env>/api.yaml
   # Remove value from spec file (don't commit secrets to git)
   ```

3. **Or use the DigitalOcean Console**:
   - Go to Apps > Select app > Settings > App-Level Environment Variables
   - Click "Edit" and add the secret value

## Troubleshooting

### Build Error: `wxt: not found` or `nest: not found`

**Cause**: Missing `NPM_CONFIG_IGNORE_SCRIPTS` or `NPM_CONFIG_PRODUCTION` environment variables.

**Fix**: Ensure both are set in the API spec:
```yaml
envs:
  - key: NPM_CONFIG_IGNORE_SCRIPTS
    value: "true"
  - key: NPM_CONFIG_PRODUCTION
    value: "false"
```

### Build Error: `Property 'X' does not exist on type 'PrismaService'`

**Cause**: Prisma client not generated before build.

**Fix**: Ensure `prisma:generate` runs before `nest build` in the build command:
```yaml
build_command: npm ci && npm run prisma:generate -w @dealeredge/api && npm run build -w @dealeredge/api
```

### Runtime Error: `JWT_SECRET is not defined` or `DATABASE_URL resolved to an empty string`

**Cause**: Required secrets not configured in DigitalOcean.

**Fix**: Set the secret values via DigitalOcean Console or by temporarily adding them to the spec file and running `doctl apps update`.

### Viewing Build/Deploy Logs

```bash
# List recent deployments
doctl apps list-deployments <app-id>

# View build logs for a specific deployment
doctl apps logs <app-id> --type build --deployment <deployment-id>

# View deploy/runtime logs
doctl apps logs <app-id> --type deploy --deployment <deployment-id>

# Follow live logs
doctl apps logs <app-id> --follow
```

## File Structure

```
deploy/
├── README.md                 # This file
├── production/
│   ├── api.yaml              # API production spec
│   └── backoffice.yaml       # Frontend production spec
└── testing/
    ├── api.yaml              # API testing spec
    └── backoffice.yaml       # Frontend testing spec
```
