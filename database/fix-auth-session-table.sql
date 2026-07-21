ALTER TABLE "session"
ADD COLUMN IF NOT EXISTS "token" text;

ALTER TABLE "session"
ADD COLUMN IF NOT EXISTS "ipAddress" text;

ALTER TABLE "session"
ADD COLUMN IF NOT EXISTS "userAgent" text;

UPDATE "session"
SET "token" = md5(random()::text || clock_timestamp()::text || coalesce("id", ''))
WHERE "token" IS NULL;

ALTER TABLE "session"
ALTER COLUMN "token" SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'session_token_key'
  ) THEN
    ALTER TABLE "session"
    ADD CONSTRAINT "session_token_key" UNIQUE ("token");
  END IF;
END $$;
