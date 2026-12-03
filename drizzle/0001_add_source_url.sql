ALTER TABLE "transcriptions" ADD COLUMN IF NOT EXISTS "source_url" text;--> statement-breakpoint
ALTER TABLE "transcriptions" ADD COLUMN IF NOT EXISTS "summary" text;
