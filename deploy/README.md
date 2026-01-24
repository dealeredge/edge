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
# 8. Run migrations via DO Console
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
# 8. Run migrations via DO Console
```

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
