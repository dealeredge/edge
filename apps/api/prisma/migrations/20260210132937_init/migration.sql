-- CreateEnum
CREATE TYPE "ClaimStatus" AS ENUM ('REJECTION_RISK', 'READY_TO_SEND', 'IN_PROGRESS', 'REJECTED', 'APPROVED', 'PENDING');

-- CreateEnum
CREATE TYPE "RejectionRiskLevel" AS ENUM ('HIGH', 'MEDIUM', 'LOW');

-- CreateEnum
CREATE TYPE "DealershipStatus" AS ENUM ('PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'BLOCKED');

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'BLOCKED', 'PENDING');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('AUDIT_FLAG', 'STATUS_UPDATE', 'NEW_COMMENT', 'COMMENT_MENTION', 'MAINTENANCE');

-- CreateEnum
CREATE TYPE "NotificationChannel" AS ENUM ('EMAIL', 'SMS', 'IN_APP');

-- CreateEnum
CREATE TYPE "NotificationFrequency" AS ENUM ('INSTANT', 'DAILY', 'WEEKLY');

-- CreateEnum
CREATE TYPE "Language" AS ENUM ('ENGLISH', 'FRENCH');

-- CreateEnum
CREATE TYPE "RoleName" AS ENUM ('DEALER_EDGE_SUPER_ADMIN', 'DEALER_EDGE_STAFF_USER', 'DEALERSHIP_OWNER', 'DEALERSHIP_STAFF_USER');

-- CreateEnum
CREATE TYPE "MonthlyProcessedWarrantyClaims" AS ENUM ('LESS_THAN_100', 'BETWEEN_100_AND_250', 'MORE_THAN_250');

-- CreateTable
CREATE TABLE "roles" (
    "id" TEXT NOT NULL,
    "description" VARCHAR(500) NOT NULL,
    "created_by" TEXT NOT NULL,
    "name" "RoleName" NOT NULL,
    "permissions" JSONB NOT NULL DEFAULT '[]',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password" TEXT,
    "first_name" VARCHAR(100) NOT NULL,
    "last_name" VARCHAR(100) NOT NULL,
    "phone_number" VARCHAR(20),
    "avatar" VARCHAR(500),
    "bio" VARCHAR(500),
    "created_by" TEXT NOT NULL,
    "status" "UserStatus" NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "role_id" TEXT NOT NULL,
    "dealership_id" TEXT,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "claims" (
    "id" TEXT NOT NULL,
    "r0_number" VARCHAR(50) NOT NULL,
    "r0_type" VARCHAR(50) NOT NULL,
    "vin" VARCHAR(17) NOT NULL,
    "model" VARCHAR(100) NOT NULL,
    "year" VARCHAR(4),
    "rejection_reason" TEXT,
    "created_by" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "status" "ClaimStatus" NOT NULL,
    "repair_order" JSONB,
    "attachments" JSONB NOT NULL DEFAULT '[]',
    "submitted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "user_id" TEXT,
    "dealership_id" TEXT NOT NULL,
    "oem_id" TEXT NOT NULL,
    "dms_id" TEXT,
    "is_archived" BOOLEAN NOT NULL DEFAULT false,
    "archived_at" TIMESTAMP(3),
    "archived_by_id" TEXT,

    CONSTRAINT "claims_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "oems" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "internal_name" VARCHAR(100) NOT NULL,
    "description" TEXT NOT NULL,
    "created_by" TEXT NOT NULL,
    "is_integrated" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "oems_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "oem_portals" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "internal_name" VARCHAR(100) NOT NULL,
    "description" TEXT NOT NULL,
    "base_url" VARCHAR(500) NOT NULL,
    "auth_url" VARCHAR(500) NOT NULL,
    "claims_url" VARCHAR(500) NOT NULL,
    "created_by" TEXT NOT NULL,
    "is_vpn_required" BOOLEAN NOT NULL DEFAULT false,
    "is_otp_required" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "oem_id" TEXT NOT NULL,

    CONSTRAINT "oem_portals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dms" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "internal_name" VARCHAR(100) NOT NULL,
    "description" TEXT,
    "created_by" TEXT NOT NULL,
    "is_integrated" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dealerships" (
    "id" TEXT NOT NULL,
    "external_id" VARCHAR(100),
    "name" VARCHAR(255) NOT NULL,
    "location" VARCHAR(255) NOT NULL,
    "created_by" TEXT NOT NULL,
    "status" "DealershipStatus" NOT NULL DEFAULT 'PENDING_APPROVAL',
    "monthly_processed_warranty_claims" "MonthlyProcessedWarrantyClaims",
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dealerships_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dealership_oems" (
    "id" TEXT NOT NULL,
    "created_by" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "dealership_id" TEXT NOT NULL,
    "oem_id" TEXT NOT NULL,

    CONSTRAINT "dealership_oems_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "oem_connections" (
    "id" TEXT NOT NULL,
    "username" VARCHAR(255) NOT NULL,
    "password" VARCHAR(255) NOT NULL,
    "created_by" TEXT NOT NULL,
    "metadata" JSONB DEFAULT '[]',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "user_id" TEXT NOT NULL,
    "oem_id" TEXT NOT NULL,
    "dealership_id" TEXT NOT NULL,

    CONSTRAINT "oem_connections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" TEXT NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT NOT NULL,
    "created_by" TEXT NOT NULL,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "type" "NotificationType" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "user_id" TEXT NOT NULL,
    "claim_id" TEXT,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_settings" (
    "id" TEXT NOT NULL,
    "created_by" TEXT NOT NULL,
    "is_sms_notifications_enabled" BOOLEAN NOT NULL DEFAULT false,
    "is_email_notifications_enabled" BOOLEAN NOT NULL DEFAULT true,
    "is_in_app_notifications_enabled" BOOLEAN NOT NULL DEFAULT true,
    "notification_frequency" "NotificationFrequency" NOT NULL DEFAULT 'INSTANT',
    "language" "Language" NOT NULL DEFAULT 'ENGLISH',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "user_id" TEXT NOT NULL,

    CONSTRAINT "user_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "comments" (
    "id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "created_by" TEXT NOT NULL,
    "reply_count" INTEGER NOT NULL DEFAULT 0,
    "mentions" JSONB NOT NULL DEFAULT '[]',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "user_id" TEXT NOT NULL,
    "claim_id" TEXT NOT NULL,
    "parent_id" TEXT,

    CONSTRAINT "comments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dealership_dms" (
    "id" TEXT NOT NULL,
    "created_by" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "dealership_id" TEXT NOT NULL,
    "supported_dms_id" TEXT NOT NULL,

    CONSTRAINT "dealership_dms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "claim_rejection_risks" (
    "id" TEXT NOT NULL,
    "motive" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "resolved_by" TEXT,
    "is_resolved" BOOLEAN NOT NULL DEFAULT false,
    "risk_level" "RejectionRiskLevel" NOT NULL,
    "detected_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolved_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "claim_id" TEXT NOT NULL,

    CONSTRAINT "claim_rejection_risks_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "roles_name_key" ON "roles"("name");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_dealership_id_idx" ON "users"("dealership_id");

-- CreateIndex
CREATE INDEX "users_role_id_idx" ON "users"("role_id");

-- CreateIndex
CREATE INDEX "users_status_idx" ON "users"("status");

-- CreateIndex
CREATE INDEX "users_created_at_id_idx" ON "users"("created_at", "id");

-- CreateIndex
CREATE INDEX "claims_dealership_id_idx" ON "claims"("dealership_id");

-- CreateIndex
CREATE INDEX "claims_status_idx" ON "claims"("status");

-- CreateIndex
CREATE INDEX "claims_oem_id_idx" ON "claims"("oem_id");

-- CreateIndex
CREATE INDEX "claims_submitted_at_idx" ON "claims"("submitted_at");

-- CreateIndex
CREATE INDEX "claims_updated_at_idx" ON "claims"("updated_at");

-- CreateIndex
CREATE INDEX "claims_r0_number_idx" ON "claims"("r0_number");

-- CreateIndex
CREATE INDEX "claims_dealership_id_status_idx" ON "claims"("dealership_id", "status");

-- CreateIndex
CREATE INDEX "claims_dealership_id_submitted_at_idx" ON "claims"("dealership_id", "submitted_at");

-- CreateIndex
CREATE INDEX "claims_status_submitted_at_idx" ON "claims"("status", "submitted_at");

-- CreateIndex
CREATE INDEX "claims_created_at_id_idx" ON "claims"("created_at", "id");

-- CreateIndex
CREATE INDEX "claims_is_archived_idx" ON "claims"("is_archived");

-- CreateIndex
CREATE INDEX "claims_dealership_id_is_archived_idx" ON "claims"("dealership_id", "is_archived");

-- CreateIndex
CREATE UNIQUE INDEX "oems_internal_name_key" ON "oems"("internal_name");

-- CreateIndex
CREATE INDEX "oems_is_integrated_idx" ON "oems"("is_integrated");

-- CreateIndex
CREATE INDEX "oems_created_at_idx" ON "oems"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "oem_portals_internal_name_key" ON "oem_portals"("internal_name");

-- CreateIndex
CREATE UNIQUE INDEX "oem_portals_oem_id_key" ON "oem_portals"("oem_id");

-- CreateIndex
CREATE UNIQUE INDEX "dms_name_key" ON "dms"("name");

-- CreateIndex
CREATE UNIQUE INDEX "dms_internal_name_key" ON "dms"("internal_name");

-- CreateIndex
CREATE INDEX "dms_is_integrated_idx" ON "dms"("is_integrated");

-- CreateIndex
CREATE INDEX "dms_created_at_idx" ON "dms"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "dealerships_external_id_key" ON "dealerships"("external_id");

-- CreateIndex
CREATE INDEX "dealerships_status_idx" ON "dealerships"("status");

-- CreateIndex
CREATE INDEX "dealerships_status_external_id_idx" ON "dealerships"("status", "external_id");

-- CreateIndex
CREATE INDEX "dealerships_created_at_idx" ON "dealerships"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "dealership_oems_dealership_id_oem_id_key" ON "dealership_oems"("dealership_id", "oem_id");

-- CreateIndex
CREATE INDEX "oem_connections_dealership_id_idx" ON "oem_connections"("dealership_id");

-- CreateIndex
CREATE INDEX "oem_connections_oem_id_idx" ON "oem_connections"("oem_id");

-- CreateIndex
CREATE INDEX "oem_connections_user_id_idx" ON "oem_connections"("user_id");

-- CreateIndex
CREATE INDEX "notifications_user_id_idx" ON "notifications"("user_id");

-- CreateIndex
CREATE INDEX "notifications_user_id_is_read_idx" ON "notifications"("user_id", "is_read");

-- CreateIndex
CREATE INDEX "notifications_created_at_idx" ON "notifications"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "user_settings_user_id_key" ON "user_settings"("user_id");

-- CreateIndex
CREATE INDEX "comments_claim_id_created_at_idx" ON "comments"("claim_id", "created_at");

-- CreateIndex
CREATE INDEX "comments_parent_id_idx" ON "comments"("parent_id");

-- CreateIndex
CREATE INDEX "comments_claim_id_parent_id_created_at_idx" ON "comments"("claim_id", "parent_id", "created_at");

-- CreateIndex
CREATE INDEX "comments_user_id_idx" ON "comments"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "dealership_dms_dealership_id_supported_dms_id_key" ON "dealership_dms"("dealership_id", "supported_dms_id");

-- CreateIndex
CREATE INDEX "claim_rejection_risks_claim_id_idx" ON "claim_rejection_risks"("claim_id");

-- CreateIndex
CREATE INDEX "claim_rejection_risks_is_resolved_idx" ON "claim_rejection_risks"("is_resolved");

-- CreateIndex
CREATE INDEX "claim_rejection_risks_claim_id_is_resolved_idx" ON "claim_rejection_risks"("claim_id", "is_resolved");

-- CreateIndex
CREATE INDEX "claim_rejection_risks_detected_at_idx" ON "claim_rejection_risks"("detected_at");

-- CreateIndex
CREATE INDEX "claim_rejection_risks_risk_level_idx" ON "claim_rejection_risks"("risk_level");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_dealership_id_fkey" FOREIGN KEY ("dealership_id") REFERENCES "dealerships"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "claims" ADD CONSTRAINT "claims_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "claims" ADD CONSTRAINT "claims_dealership_id_fkey" FOREIGN KEY ("dealership_id") REFERENCES "dealerships"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "claims" ADD CONSTRAINT "claims_oem_id_fkey" FOREIGN KEY ("oem_id") REFERENCES "oems"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "claims" ADD CONSTRAINT "claims_dms_id_fkey" FOREIGN KEY ("dms_id") REFERENCES "dms"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "claims" ADD CONSTRAINT "claims_archived_by_id_fkey" FOREIGN KEY ("archived_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "oem_portals" ADD CONSTRAINT "oem_portals_oem_id_fkey" FOREIGN KEY ("oem_id") REFERENCES "oems"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dealership_oems" ADD CONSTRAINT "dealership_oems_dealership_id_fkey" FOREIGN KEY ("dealership_id") REFERENCES "dealerships"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dealership_oems" ADD CONSTRAINT "dealership_oems_oem_id_fkey" FOREIGN KEY ("oem_id") REFERENCES "oems"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "oem_connections" ADD CONSTRAINT "oem_connections_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "oem_connections" ADD CONSTRAINT "oem_connections_oem_id_fkey" FOREIGN KEY ("oem_id") REFERENCES "oems"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "oem_connections" ADD CONSTRAINT "oem_connections_dealership_id_fkey" FOREIGN KEY ("dealership_id") REFERENCES "dealerships"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_claim_id_fkey" FOREIGN KEY ("claim_id") REFERENCES "claims"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_settings" ADD CONSTRAINT "user_settings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comments" ADD CONSTRAINT "comments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comments" ADD CONSTRAINT "comments_claim_id_fkey" FOREIGN KEY ("claim_id") REFERENCES "claims"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comments" ADD CONSTRAINT "comments_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "comments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dealership_dms" ADD CONSTRAINT "dealership_dms_dealership_id_fkey" FOREIGN KEY ("dealership_id") REFERENCES "dealerships"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dealership_dms" ADD CONSTRAINT "dealership_dms_supported_dms_id_fkey" FOREIGN KEY ("supported_dms_id") REFERENCES "dms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "claim_rejection_risks" ADD CONSTRAINT "claim_rejection_risks_claim_id_fkey" FOREIGN KEY ("claim_id") REFERENCES "claims"("id") ON DELETE CASCADE ON UPDATE CASCADE;
