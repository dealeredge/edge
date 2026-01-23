# DealerEdge Infrastructure

Digital Ocean App Platform deployment configuration for DealerEdge.

## Architecture

```mermaid
graph TB
    subgraph "Production Environment"
        subgraph "Frontend App"
            FP[Static Site<br/>app.dealeredge.io]
        end

        subgraph "API App"
            AP[Web Service<br/>api.dealeredge.io]
            PGP[(PostgreSQL 18)]
            VKP[(Valkey 8)]
        end

        SPP[DO Spaces<br/>dealeredge-files-production]
    end

    subgraph "Testing Environment"
        subgraph "Frontend App Test"
            FT[Static Site<br/>app.testing.dealeredge.io]
        end

        subgraph "API App Test"
            AT[Web Service<br/>api.testing.dealeredge.io]
            PGT[(PostgreSQL 18)]
            VKT[(Valkey 8)]
        end

        SPT[DO Spaces<br/>dealeredge-files-testing]
    end

    subgraph "External Services"
        SMTP[SMTP Server]
        MR[Motive Retail API]
    end

    FP -->|API Calls| AP
    AP --> PGP
    AP --> VKP
    AP --> SPP
    AP --> SMTP
    AP --> MR

    FT -->|API Calls| AT
    AT --> PGT
    AT --> VKT
    AT --> SPT
    AT --> SMTP
    AT --> MR

    GH[GitHub Repository] -->|main branch| FP
    GH -->|main branch| AP
    GH -->|testing branch| FT
    GH -->|testing branch| AT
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

| Environment | Branch | Frontend Domain | API Domain |
|-------------|--------|-----------------|------------|
| Production | `main` | `app.dealeredge.io` | `api.dealeredge.io` |
| Testing | `testing` | `app.testing.dealeredge.io` | `api.testing.dealeredge.io` |

## Setup Guide

### Prerequisites

1. Install doctl CLI: `brew install doctl`
2. Authenticate: `doctl auth init`
3. Create Spaces API key in DO Console

### Deploy Testing Environment

```bash
# 1. Create Spaces bucket
doctl compute space create dealeredge-files-testing --region nyc3

# 2. Deploy API (includes PostgreSQL + Valkey)
doctl apps create --spec .do/testing/api.yaml

# 3. Deploy Frontend
doctl apps create --spec .do/testing/backoffice.yaml

# 4. Configure DNS (add CNAME records)
# app.testing.dealeredge.io -> <frontend-app>.ondigitalocean.app
# api.testing.dealeredge.io -> <api-app>.ondigitalocean.app

# 5. Set secrets in DO Console
# 6. Run migrations via DO Console
```

### Deploy Production Environment

```bash
# 1. Create Spaces bucket
doctl compute space create dealeredge-files-production --region nyc3

# 2. Deploy API
doctl apps create --spec .do/production/api.yaml

# 3. Deploy Frontend
doctl apps create --spec .do/production/backoffice.yaml

# 4. Configure DNS
# app.dealeredge.io -> <frontend-app>.ondigitalocean.app
# api.dealeredge.io -> <api-app>.ondigitalocean.app

# 5. Set secrets in DO Console
# 6. Run migrations via DO Console
```

## Required Secrets

Set these in DO Console after deployment:

| Secret | Description |
|--------|-------------|
| `JWT_SECRET` | Auth token signing key (generate with `openssl rand -hex 32`) |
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

## DNS Configuration

Add CNAME records in your DNS provider for `dealeredge.io`:

| Record | Type | Value |
|--------|------|-------|
| `app` | CNAME | `dealeredge-frontend-production.ondigitalocean.app` |
| `api` | CNAME | `dealeredge-api-production.ondigitalocean.app` |
| `app.testing` | CNAME | `dealeredge-frontend-testing.ondigitalocean.app` |
| `api.testing` | CNAME | `dealeredge-api-testing.ondigitalocean.app` |

> **Note**: After deployment, DO will provide the exact CNAME target. SSL certificates are auto-provisioned.

## Useful Commands

```bash
# List apps
doctl apps list

# Get app info
doctl apps get <app-id>

# View logs
doctl apps logs <app-id>

# Update app from spec
doctl apps update <app-id> --spec .do/<env>/<spec>.yaml

# Run console command (for migrations)
doctl apps console <app-id>

# Export current app spec
doctl apps spec get <app-id> > exported-spec.yaml
```

## File Structure

```
.do/
├── README.md                 # This file
├── production/
│   ├── api.yaml              # API production spec
│   └── backoffice.yaml       # Frontend production spec
└── testing/
    ├── api.yaml              # API testing spec
    └── backoffice.yaml       # Frontend testing spec
```
