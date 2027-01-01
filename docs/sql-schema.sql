-- ============================================================
-- NexusLearn - Full PostgreSQL Schema (Neon) + Seed Data
-- Run this entire file in the Neon SQL Editor.
-- ============================================================

-- ── Schema ──────────────────────────────────────────────────

-- CreateTable
CREATE TABLE IF NOT EXISTS "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'STUDENT',
    "phone" TEXT,
    "provider" TEXT,
    "providerId" TEXT,
    "avatarUrl" TEXT,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "courses" (
    "id" TEXT NOT NULL,
    "creatorId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'DIGITAL',
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "priceGhs" DOUBLE PRECISION NOT NULL,
    "isBasic" BOOLEAN NOT NULL DEFAULT false,
    "teaserUrl" TEXT NOT NULL,
    "coverImageUrl" TEXT,
    "hasOrderBump" BOOLEAN NOT NULL DEFAULT false,
    "orderBumpTitle" TEXT,
    "orderBumpPriceGhs" DOUBLE PRECISION DEFAULT 0.0,
    "maxSeats" INTEGER DEFAULT 0,
    "bookedSeats" INTEGER DEFAULT 0,
    "venueLocation" TEXT,
    "labDates" TEXT,
    "depositGhs" DOUBLE PRECISION,
    "balanceDueDays" INTEGER,
    "platformFeeOverride" DOUBLE PRECISION,
    "rejectionReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "venueId" TEXT,
    "instructorId" TEXT,

    CONSTRAINT "courses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "modules" (
    "id" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "orderIndex" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "modules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "lessons" (
    "id" TEXT NOT NULL,
    "moduleId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "videoUrl" TEXT,
    "content" TEXT,
    "orderIndex" INTEGER NOT NULL DEFAULT 0,
    "isFreePreview" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "lessons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "questions" (
    "id" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "upvotes" INTEGER NOT NULL DEFAULT 0,
    "resolved" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "answers" (
    "id" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "isOfficial" BOOLEAN NOT NULL DEFAULT false,
    "upvotes" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "answers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "announcements" (
    "id" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "announcements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "nexa_conversations" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "courseId" TEXT,
    "title" TEXT NOT NULL DEFAULT 'New conversation',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "nexa_conversations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "nexa_messages" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "provider" TEXT,
    "model" TEXT,
    "usedLLM" BOOLEAN NOT NULL DEFAULT false,
    "tokensUsed" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "nexa_messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "orders" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "basePriceGhs" DOUBLE PRECISION NOT NULL,
    "includedBump" BOOLEAN NOT NULL DEFAULT false,
    "bumpPriceGhs" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "totalAmountGhs" DOUBLE PRECISION NOT NULL,
    "platformFeeGhs" DOUBLE PRECISION NOT NULL,
    "creatorShareGhs" DOUBLE PRECISION NOT NULL,
    "paymentChannel" TEXT NOT NULL DEFAULT 'MOMO_MTN',
    "paymentStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "seatStatus" TEXT DEFAULT 'CONFIRMED',
    "idempotencyKey" TEXT,
    "couponId" TEXT,
    "discountGhs" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "payment_logs" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "transactionRef" TEXT NOT NULL,
    "channel" TEXT NOT NULL,
    "amountGhs" DOUBLE PRECISION NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "rawPayload" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payment_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "swipe_assets" (
    "id" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "assetType" TEXT NOT NULL DEFAULT 'WHATSAPP_SCRIPT',
    "contentText" TEXT,
    "fileUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "swipe_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "system_assets" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "mimeType" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "system_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "venues" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "capacity" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "venues_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "instructors" (
    "id" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "bio" TEXT,
    "phone" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "instructors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "enrollments" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "accessGranted" BOOLEAN NOT NULL DEFAULT false,
    "progress" INTEGER NOT NULL DEFAULT 0,
    "streakCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "orderId" TEXT,

    CONSTRAINT "enrollments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "waitlist" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notified" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "waitlist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "reviews" (
    "id" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "wishlists" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "wishlists_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "notifications" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "metadata" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "lesson_progress" (
    "id" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "lesson_progress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "subscriptions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "amountGhs" DOUBLE PRECISION NOT NULL,
    "renewsAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "system_audit_log" (
    "id" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "details" TEXT,
    "performedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "system_audit_log_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "nexa_ai_config" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "provider" TEXT NOT NULL DEFAULT 'OPENAI',
    "baseUrl" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "apiKey" TEXT,
    "systemPrompt" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "nexa_ai_config_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "chatbot_replies" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'ALL',
    "trigger" TEXT NOT NULL,
    "question" TEXT,
    "answer" TEXT NOT NULL,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "chatbot_replies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "nexa_global_config" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT 'Nexa',
    "avatarUrl" TEXT,
    "tagline" TEXT NOT NULL DEFAULT 'Your AI assistant on NexusLearn',
    "defaultOfflineMessage" TEXT NOT NULL DEFAULT 'I''m currently offline. Please leave a message and I''ll get back to you!',
    "welcomeMessage" TEXT NOT NULL DEFAULT 'Hello! I''m Nexa. How can I help you today?',
    "primaryColor" TEXT NOT NULL DEFAULT '#7C3AED',
    "widgetPosition" TEXT NOT NULL DEFAULT 'bottom-right',
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "nexa_global_config_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "coupons" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "discountType" TEXT NOT NULL,
    "discountValue" DOUBLE PRECISION NOT NULL,
    "minOrderGhs" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "maxUses" INTEGER NOT NULL DEFAULT 0,
    "usedCount" INTEGER NOT NULL DEFAULT 0,
    "startsAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "coupons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "payouts" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "amountGhs" DOUBLE PRECISION NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PROCESSING',
    "method" TEXT NOT NULL DEFAULT 'MOBILE_MONEY',
    "reference" TEXT,
    "notes" TEXT,
    "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processedAt" TIMESTAMP(3),

    CONSTRAINT "payouts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "certificates" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "enrolledAt" TIMESTAMP(3) NOT NULL,
    "completedAt" TIMESTAMP(3),
    "certificateId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "certificates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "advertisements" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT,
    "imageUrl" TEXT,
    "linkUrl" TEXT,
    "ctaText" TEXT NOT NULL DEFAULT 'Learn More',
    "placement" TEXT NOT NULL DEFAULT 'LANDING_BANNER',
    "targetRoles" TEXT NOT NULL DEFAULT '',
    "priority" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "impressions" INTEGER NOT NULL DEFAULT 0,
    "clicks" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "advertisements_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "courses_slug_key" ON "courses"("slug");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "orders_idempotencyKey_key" ON "orders"("idempotencyKey");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "payment_logs_orderId_key" ON "payment_logs"("orderId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "payment_logs_transactionRef_key" ON "payment_logs"("transactionRef");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "system_assets_key_key" ON "system_assets"("key");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "enrollments_orderId_key" ON "enrollments"("orderId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "enrollments_studentId_courseId_key" ON "enrollments"("studentId", "courseId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "waitlist_userId_courseId_key" ON "waitlist"("userId", "courseId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "reviews_courseId_userId_key" ON "reviews"("courseId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "wishlists_userId_courseId_key" ON "wishlists"("userId", "courseId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "lesson_progress_enrollmentId_lessonId_key" ON "lesson_progress"("enrollmentId", "lessonId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "nexa_ai_config_key_key" ON "nexa_ai_config"("key");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "chatbot_replies_key_key" ON "chatbot_replies"("key");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "nexa_global_config_key_key" ON "nexa_global_config"("key");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "coupons_code_key" ON "coupons"("code");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "certificates_certificateId_key" ON "certificates"("certificateId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "certificates_userId_courseId_key" ON "certificates"("userId", "courseId");

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "courses" ADD CONSTRAINT "courses_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "courses" ADD CONSTRAINT "courses_venueId_fkey" FOREIGN KEY ("venueId") REFERENCES "venues"("id") ON DELETE SET NULL ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "courses" ADD CONSTRAINT "courses_instructorId_fkey" FOREIGN KEY ("instructorId") REFERENCES "instructors"("id") ON DELETE SET NULL ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "modules" ADD CONSTRAINT "modules_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "lessons" ADD CONSTRAINT "lessons_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "modules"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "questions" ADD CONSTRAINT "questions_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "questions" ADD CONSTRAINT "questions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "answers" ADD CONSTRAINT "answers_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "answers" ADD CONSTRAINT "answers_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "announcements" ADD CONSTRAINT "announcements_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "announcements" ADD CONSTRAINT "announcements_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "nexa_conversations" ADD CONSTRAINT "nexa_conversations_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "nexa_messages" ADD CONSTRAINT "nexa_messages_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "nexa_conversations"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "orders" ADD CONSTRAINT "orders_couponId_fkey" FOREIGN KEY ("couponId") REFERENCES "coupons"("id") ON DELETE SET NULL ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "orders" ADD CONSTRAINT "orders_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "orders" ADD CONSTRAINT "orders_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "payment_logs" ADD CONSTRAINT "payment_logs_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "swipe_assets" ADD CONSTRAINT "swipe_assets_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE SET NULL ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "waitlist" ADD CONSTRAINT "waitlist_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "waitlist" ADD CONSTRAINT "waitlist_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "reviews" ADD CONSTRAINT "reviews_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "reviews" ADD CONSTRAINT "reviews_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "wishlists" ADD CONSTRAINT "wishlists_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "wishlists" ADD CONSTRAINT "wishlists_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "notifications" ADD CONSTRAINT "notifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "lesson_progress" ADD CONSTRAINT "lesson_progress_enrollmentId_fkey" FOREIGN KEY ("enrollmentId") REFERENCES "enrollments"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "payouts" ADD CONSTRAINT "payouts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "certificates" ADD CONSTRAINT "certificates_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AddForeignKey
DO $$ BEGIN ALTER TABLE "certificates" ADD CONSTRAINT "certificates_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Ensure new columns exist on pre-existing tables
ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "isBasic" BOOLEAN NOT NULL DEFAULT false;

-- ============================================================
-- SEED DATA
-- ============================================================

-- Users
INSERT INTO "users" ("id","email","passwordHash","fullName","role","phone","emailVerified","createdAt","updatedAt")
VALUES
('11111111-1111-1111-1111-111111111111','admin@nexuslearn.app','$2a$10$BvB3kWEdkHOjbSZqVTKdUu57mxgCwr0tItEumnLCIWz8per0wBlva','System Administrator','ADMIN','+233200000000',true,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('22222222-2222-2222-2222-222222222222','creator@nexuslearn.app','$2a$10$r5XS9nkiCTZ2J4Y5JwkpS.eg4.fqqOZ/UX6KSwuJdwtjj8jskSnPG','Kofi Mensah','ADMIN','+233201234567',true,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('33333333-3333-3333-3333-333333333333','student@nexuslearn.app','$2a$10$pHF8Z1ul2v49afARBQNibutiNmZWz67Sa/pP5SDmaGZWsLWKloT36','Ama Osei','STUDENT','+233205555555',true,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)
ON CONFLICT ("email") DO NOTHING;

-- Courses (sample + basic)
INSERT INTO "courses" ("id","creatorId","title","slug","description","type","status","priceGhs","isBasic","teaserUrl","hasOrderBump","orderBumpTitle","orderBumpPriceGhs","maxSeats","bookedSeats","venueLocation","labDates","depositGhs","balanceDueDays","createdAt","updatedAt")
VALUES
('66666666-6666-6666-6666-666666666661','22222222-2222-2222-2222-222222222222','Basic English','basic-english','Core English reading, writing, and communication skills.','DIGITAL','PUBLISHED',0,true,'https://www.youtube.com/watch?v=Fxj0qydni_E',false,NULL,0,0,0,NULL,NULL,NULL,NULL,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('66666666-6666-6666-6666-666666666662','22222222-2222-2222-2222-222222222222','Basic Math','basic-math','Fundamental arithmetic, algebra, and problem solving.','DIGITAL','PUBLISHED',0,true,'https://www.youtube.com/watch?v=Fxj0qydni_E',false,NULL,0,0,0,NULL,NULL,NULL,NULL,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('66666666-6666-6666-6666-666666666663','22222222-2222-2222-2222-222222222222','Basic Science','basic-science','Introduction to science concepts and experiments.','DIGITAL','PUBLISHED',0,true,'https://www.youtube.com/watch?v=Fxj0qydni_E',false,NULL,0,0,0,NULL,NULL,NULL,NULL,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('66666666-6666-6666-6666-666666666664','22222222-2222-2222-2222-222222222222','Basic Computer Skills','basic-computer-skills','Computer basics: hardware, software, typing, and safe internet use.','DIGITAL','PUBLISHED',0,true,'https://www.youtube.com/watch?v=Fxj0qydni_E',false,NULL,0,0,0,NULL,NULL,NULL,NULL,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('66666666-6666-6666-6666-666666666665','22222222-2222-2222-2222-222222222222','Digital Literacy','digital-literacy','Using digital tools, search, and online safety for everyday learning.','DIGITAL','PUBLISHED',0,true,'https://www.youtube.com/watch?v=Fxj0qydni_E',false,NULL,0,0,0,NULL,NULL,NULL,NULL,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('66666666-6666-6666-6666-666666666666','22222222-2222-2222-2222-222222222222','Introduction to Artificial Intelligence','intro-to-ai','What AI is, how it helps learning, and using AI tools responsibly.','DIGITAL','PUBLISHED',0,true,'https://www.youtube.com/watch?v=Fxj0qydni_E',false,NULL,0,0,0,NULL,NULL,NULL,NULL,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('66666666-6666-6666-6666-666666666667','22222222-2222-2222-2222-222222222222','Coding Fundamentals for Kids','coding-fundamentals-kids','Logic, sequences, and simple programming concepts for children.','DIGITAL','PUBLISHED',0,true,'https://www.youtube.com/watch?v=Fxj0qydni_E',false,NULL,0,0,0,NULL,NULL,NULL,NULL,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO NOTHING;

-- Clean previous basic-course modules/lessons so seed data stays current
DELETE FROM "lessons" WHERE "moduleId" IN ('77777777-7777-7777-7777-777777777772','77777777-7777-7777-7777-777777777773','77777777-7777-7777-7777-777777777774','77777777-7777-7777-7777-777777777775','77777777-7777-7777-7777-777777777776','77777777-7777-7777-7777-777777777777','77777777-7777-7777-7777-777777777778');
DELETE FROM "modules" WHERE "courseId" IN ('66666666-6666-6666-6666-666666666661','66666666-6666-6666-6666-666666666662','66666666-6666-6666-6666-666666666663','66666666-6666-6666-6666-666666666664','66666666-6666-6666-6666-666666666665','66666666-6666-6666-6666-666666666666','66666666-6666-6666-6666-666666666667');

-- Modules
INSERT INTO "modules" ("id","courseId","title","orderIndex","createdAt","updatedAt") VALUES
('77777777-7777-7777-7777-777777777772','66666666-6666-6666-6666-666666666661','Module 1: Core Lessons',1,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('77777777-7777-7777-7777-777777777773','66666666-6666-6666-6666-666666666662','Module 1: Core Lessons',1,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('77777777-7777-7777-7777-777777777774','66666666-6666-6666-6666-666666666663','Module 1: Core Lessons',1,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('77777777-7777-7777-7777-777777777775','66666666-6666-6666-6666-666666666664','Module 1: Core Lessons',1,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('77777777-7777-7777-7777-777777777776','66666666-6666-6666-6666-666666666665','Module 1: Core Lessons',1,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('77777777-7777-7777-7777-777777777777','66666666-6666-6666-6666-666666666666','Module 1: Core Lessons',1,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('77777777-7777-7777-7777-777777777778','66666666-6666-6666-6666-666666666667','Module 1: Core Lessons',1,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;

-- Lessons
INSERT INTO "lessons" ("id","moduleId","title","videoUrl","content","orderIndex","isFreePreview","createdAt","updatedAt") VALUES
('88888888-8888-8888-8888-000000000001','77777777-7777-7777-7777-777777777772','Lesson 1: Greetings and Introductions','https://www.youtube.com/watch?v=Fxj0qydni_E','Learn subject pronouns, basic greetings, and how to introduce yourself in English.',1,true,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000002','77777777-7777-7777-7777-777777777772','Lesson 2: Basic Pronouns and the Verb To Be','https://www.youtube.com/watch?v=l0Xtt9WpHVY','Practice I, you, he, she and simple sentences with am, is, and are.',2,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000003','77777777-7777-7777-7777-777777777772','Lesson 3: Introducing Yourself','https://www.youtube.com/watch?v=zcsIUvGGiLE','Say your name, where you are from, and your age.',3,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000004','77777777-7777-7777-7777-777777777772','Lesson 4: English Basics in 30 Minutes','https://www.youtube.com/watch?v=juKd26qkNAw','Review greetings, questions, and everyday phrases.',4,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000005','77777777-7777-7777-7777-777777777772','Lesson 5: How to Learn English','https://www.youtube.com/watch?v=FWI9GEwJNzc','Tips and habits for building English skills.',5,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000006','77777777-7777-7777-7777-777777777772','Lesson 6: Basic English Course Overview','https://www.youtube.com/watch?v=J3Y__NhsMlo','Step-by-step overview of beginner English.',6,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000007','77777777-7777-7777-7777-777777777773','Lesson 1: Addition and Subtraction','https://www.youtube.com/watch?v=4pB_ki1EmNc','Basic operations with whole numbers.',1,true,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000008','77777777-7777-7777-7777-777777777773','Lesson 2: Basic Addition (Khan Academy)','https://www.youtube.com/watch?v=AuX7nPBqDts','Visual ways to add numbers.',2,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000009','77777777-7777-7777-7777-777777777773','Lesson 3: Numbers and Number Sets','https://www.youtube.com/watch?v=yT3jh2aZN68','Natural numbers, integers, and rational numbers.',3,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000010','77777777-7777-7777-7777-777777777773','Lesson 4: Addition and Subtraction with Decimals','https://www.youtube.com/watch?v=e78_5WIssSU','Add and subtract whole and decimal numbers.',4,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000011','77777777-7777-7777-7777-777777777773','Lesson 5: Basic Math Full Course','https://www.youtube.com/watch?v=ouSBMI82cmk','28 must-know topics for beginners.',5,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000012','77777777-7777-7777-7777-777777777773','Lesson 6: Natural Numbers','https://www.youtube.com/watch?v=pkFvTh8T44U','Properties of natural numbers and integers.',6,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000013','77777777-7777-7777-7777-777777777774','Lesson 1: Introduction to Science','https://www.youtube.com/watch?v=QjFP7ywz3A0','What science is and how we study the world.',1,true,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000014','77777777-7777-7777-7777-777777777774','Lesson 2: Basic Chemistry Concepts','https://www.youtube.com/watch?v=bka20Q9TN6M','Periodic table, elements, and metric system.',2,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000015','77777777-7777-7777-7777-777777777774','Lesson 3: Physics Basics','https://www.youtube.com/watch?v=b1t41Q3xRM8','Distance, speed, force, and motion.',3,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000016','77777777-7777-7777-7777-777777777774','Lesson 4: Chemistry from Scratch','https://www.youtube.com/watch?v=mOt8jQZA4ok','Atoms, molecules, and the mole.',4,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000017','77777777-7777-7777-7777-777777777774','Lesson 5: Simple Science Introduction','https://www.youtube.com/watch?v=NAONjwUTLEg','Science for educators, students, and parents.',5,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000018','77777777-7777-7777-7777-777777777774','Lesson 6: Introduction to Chemistry','https://www.youtube.com/watch?v=ZuWa827qAao','Start chemistry from scratch.',6,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000019','77777777-7777-7777-7777-777777777775','Lesson 1: How the Internet Works','https://www.youtube.com/watch?v=WGR0AFFaxwE','Networks, clients, and servers. Reference: roadmap.sh Internet Fundamentals; NexusLearn replicates with its own diagrams and examples.',1,true,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000020','77777777-7777-7777-7777-777777777775','Lesson 2: What is HTTP?','https://www.youtube.com/watch?v=y2kg3MOk1sY','Requests, responses, methods, and status codes. Reference: roadmap.sh Internet Fundamentals; replicated with our own examples.',2,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000021','77777777-7777-7777-7777-777777777775','Lesson 3: Domain Names and URLs','https://www.youtube.com/watch?v=rtnPIb6Dszk','Domains, TLDs, and subdomains. Reference: roadmap.sh; replicated with our own examples.',3,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000022','77777777-7777-7777-7777-777777777775','Lesson 4: Hosting and Deployment','https://www.youtube.com/watch?v=4qWKKjkr_wE','Static vs dynamic hosting. Reference: roadmap.sh; replicated with our own examples.',4,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000023','77777777-7777-7777-7777-777777777775','Lesson 5: DNS and How It Works','https://www.youtube.com/watch?v=LNI4WtLvkRk','Resolvers, records, caching, and TTL. Reference: roadmap.sh; replicated with our own examples.',5,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000024','77777777-7777-7777-7777-777777777775','Lesson 6: What Browsers Do','https://www.youtube.com/watch?v=qa6yUlkc6wA','Fetch, render, run JavaScript, DevTools. Reference: roadmap.sh; replicated with our own examples.',6,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000025','77777777-7777-7777-7777-777777777776','Lesson 1: Using the Web Safely','https://www.youtube.com/watch?v=_LElWqXi7Ag','Search, privacy, and passwords. Reference: roadmap.sh HTML/Internet; replicated with our own examples.',1,true,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000026','77777777-7777-7777-7777-777777777776','Lesson 2: Reading a Web Page','https://www.youtube.com/watch?v=ZNltc2suY3k','Headings, links, and images. Reference: roadmap.sh HTML pack; replicated with our own examples.',2,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000027','77777777-7777-7777-7777-777777777776','Lesson 3: Creating a Simple Page','https://www.youtube.com/watch?v=8fCQ_ZuL2TY','Basic HTML tags. Reference: roadmap.sh HTML pack; replicated with our own examples.',3,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000028','77777777-7777-7777-7777-777777777776','Lesson 4: Images and Media','https://www.youtube.com/watch?v=f4B0q2oOLbs','Alt text and captions. Reference: roadmap.sh; replicated with our own examples.',4,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000029','77777777-7777-7777-7777-777777777776','Lesson 5: Forms and Input','https://www.youtube.com/watch?v=V4wU7uU-s3w','Labels and validation. Reference: roadmap.sh; replicated with our own examples.',5,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000030','77777777-7777-7777-7777-777777777776','Lesson 6: Staying Organized Online','https://www.youtube.com/watch?v=uPdYt5YABnU','Bookmarks, files, and folders. Reference: roadmap.sh; replicated with our own examples.',6,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000031','77777777-7777-7777-7777-777777777777','Lesson 1: What is AI?','https://www.youtube.com/watch?v=V5SlozGUnLA','What AI is and how it helps learning. Reference: roadmap.sh AI Agents; replicated with our own demos.',1,true,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000032','77777777-7777-7777-7777-777777777777','Lesson 2: How AI Helps Learning','https://www.youtube.com/watch?v=tchN4xa4pfg','AI tools for students. Reference: roadmap.sh; replicated with our own demos.',2,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000033','77777777-7777-7777-7777-777777777777','Lesson 3: Using AI Responsibly','https://www.youtube.com/watch?v=VGFpV3Qj4as','Fair and safe use. Reference: roadmap.sh; replicated with our own demos.',3,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000034','77777777-7777-7777-7777-777777777777','Lesson 4: AI in Daily Life','https://www.youtube.com/watch?v=Yq0QkCxoTHM','Examples around us. Reference: roadmap.sh; replicated with our own demos.',4,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000035','77777777-7777-7777-7777-777777777777','Lesson 5: Simple AI Demos','https://www.youtube.com/watch?v=QkT3pJoz-IQ','Hands-on demos. Reference: roadmap.sh; replicated with our own demos.',5,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000036','77777777-7777-7777-7777-777777777777','Lesson 6: Your AI Learning Plan','https://www.youtube.com/watch?v=Al-o4eQyFYc','Next steps. Reference: roadmap.sh; replicated with our own demos.',6,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000037','77777777-7777-7777-7777-777777777778','Lesson 1: What is Coding?','https://www.youtube.com/watch?v=g1J4181W8ss','Instructions for computers. Reference: roadmap.sh JavaScript Foundations; replicated with our own examples.',1,true,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000038','77777777-7777-7777-7777-777777777778','Lesson 2: Values and Variables','https://www.youtube.com/watch?v=_j4Lj-BT00g','Names for data. Reference: roadmap.sh; replicated with our own examples.',2,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000039','77777777-7777-7777-7777-777777777778','Lesson 3: Making Decisions','https://www.youtube.com/watch?v=4XYiESFU3Jo','If/else in plain words. Reference: roadmap.sh; replicated with our own examples.',3,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000040','77777777-7777-7777-7777-777777777778','Lesson 4: Loops','https://www.youtube.com/watch?v=hxeLsf5arBg','Repeating steps. Reference: roadmap.sh; replicated with our own examples.',4,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000041','77777777-7777-7777-7777-777777777778','Lesson 5: Functions','https://www.youtube.com/watch?v=THOEQ5soVpY','Reusable blocks. Reference: roadmap.sh; replicated with our own examples.',5,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('88888888-8888-8888-8888-000000000042','77777777-7777-7777-7777-777777777778','Lesson 6: Build a Small Project','https://www.youtube.com/watch?v=m8DXAsyaMK0','Put it together. Reference: roadmap.sh; replicated with our own examples.',6,false,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;

-- Enrollments (student in the four basic courses)
INSERT INTO "enrollments" ("id","studentId","courseId","accessGranted","progress","streakCount","createdAt","updatedAt")
VALUES
('99999999-9999-9999-9999-999999999991','33333333-3333-3333-3333-333333333333','66666666-6666-6666-6666-666666666661',true,0,0,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('99999999-9999-9999-9999-999999999992','33333333-3333-3333-3333-333333333333','66666666-6666-6666-6666-666666666662',true,0,0,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('99999999-9999-9999-9999-999999999993','33333333-3333-3333-3333-333333333333','66666666-6666-6666-6666-666666666663',true,0,0,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('99999999-9999-9999-9999-999999999994','33333333-3333-3333-3333-333333333333','66666666-6666-6666-6666-666666666664',true,0,0,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('99999999-9999-9999-9999-999999999995','33333333-3333-3333-3333-333333333333','66666666-6666-6666-6666-666666666665',true,0,0,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('99999999-9999-9999-9999-999999999996','33333333-3333-3333-3333-333333333333','66666666-6666-6666-6666-666666666666',true,0,0,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
('99999999-9999-9999-9999-999999999997','33333333-3333-3333-3333-333333333333','66666666-6666-6666-6666-666666666667',true,0,0,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)
ON CONFLICT ("studentId","courseId") DO NOTHING;

-- System assets
INSERT INTO "system_assets" ("id","key","fileUrl","mimeType","updatedAt") VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1','LOGO_MAIN','/assets/branding/logo-main.svg','image/svg+xml',CURRENT_TIMESTAMP),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2','LOGO_MAIN_LIGHT','/assets/branding/logo-main-light.svg','image/svg+xml',CURRENT_TIMESTAMP),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3','LOGO_NEXA','/assets/branding/logo-nexa.svg','image/svg+xml',CURRENT_TIMESTAMP),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4','PLACEHOLDER_COURSE','/assets/branding/placeholder-course.jpg','image/jpeg',CURRENT_TIMESTAMP),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5','PLACEHOLDER_AVATAR','/assets/branding/placeholder-avatar.png','image/png',CURRENT_TIMESTAMP)
ON CONFLICT ("key") DO NOTHING;
