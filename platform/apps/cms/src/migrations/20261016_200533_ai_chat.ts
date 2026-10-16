import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_chats_messages_role" AS ENUM('user', 'assistant');
  CREATE TYPE "public"."enum_chats_status" AS ENUM('open', 'converted', 'closed');
  ALTER TYPE "public"."enum_leads_intent" ADD VALUE 'ai-chat';
  CREATE TABLE "chats_messages" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"role" "enum_chats_messages_role" NOT NULL,
  	"at" timestamp(3) with time zone,
  	"content" varchar NOT NULL
  );
  
  CREATE TABLE "chats" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"tenant_id" integer,
  	"status" "enum_chats_status" DEFAULT 'open',
  	"lead_id" integer,
  	"context_page_url" varchar,
  	"context_locale" varchar,
  	"context_project_id" integer,
  	"context_listing_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "leads" ADD COLUMN "chat_id" integer;
  ALTER TABLE "navigation" ADD COLUMN "ai_chat_enabled" boolean DEFAULT false;
  ALTER TABLE "navigation" ADD COLUMN "ai_chat_handoff_to_whats_app" boolean DEFAULT true;
  ALTER TABLE "navigation" ADD COLUMN "ai_chat_capture_lead" boolean DEFAULT true;
  ALTER TABLE "navigation_locales" ADD COLUMN "ai_chat_launcher_label" varchar;
  ALTER TABLE "navigation_locales" ADD COLUMN "ai_chat_greeting" varchar;
  ALTER TABLE "navigation_locales" ADD COLUMN "ai_chat_instructions" varchar;
  ALTER TABLE "_navigation_v" ADD COLUMN "version_ai_chat_enabled" boolean DEFAULT false;
  ALTER TABLE "_navigation_v" ADD COLUMN "version_ai_chat_handoff_to_whats_app" boolean DEFAULT true;
  ALTER TABLE "_navigation_v" ADD COLUMN "version_ai_chat_capture_lead" boolean DEFAULT true;
  ALTER TABLE "_navigation_v_locales" ADD COLUMN "version_ai_chat_launcher_label" varchar;
  ALTER TABLE "_navigation_v_locales" ADD COLUMN "version_ai_chat_greeting" varchar;
  ALTER TABLE "_navigation_v_locales" ADD COLUMN "version_ai_chat_instructions" varchar;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "chats_id" integer;
  ALTER TABLE "chats_messages" ADD CONSTRAINT "chats_messages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."chats"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "chats" ADD CONSTRAINT "chats_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "chats" ADD CONSTRAINT "chats_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "chats" ADD CONSTRAINT "chats_context_project_id_projects_id_fk" FOREIGN KEY ("context_project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "chats" ADD CONSTRAINT "chats_context_listing_id_listings_id_fk" FOREIGN KEY ("context_listing_id") REFERENCES "public"."listings"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "chats_messages_order_idx" ON "chats_messages" USING btree ("_order");
  CREATE INDEX "chats_messages_parent_id_idx" ON "chats_messages" USING btree ("_parent_id");
  CREATE INDEX "chats_tenant_idx" ON "chats" USING btree ("tenant_id");
  CREATE INDEX "chats_lead_idx" ON "chats" USING btree ("lead_id");
  CREATE INDEX "chats_context_context_project_idx" ON "chats" USING btree ("context_project_id");
  CREATE INDEX "chats_context_context_listing_idx" ON "chats" USING btree ("context_listing_id");
  CREATE INDEX "chats_updated_at_idx" ON "chats" USING btree ("updated_at");
  CREATE INDEX "chats_created_at_idx" ON "chats" USING btree ("created_at");
  ALTER TABLE "leads" ADD CONSTRAINT "leads_chat_id_chats_id_fk" FOREIGN KEY ("chat_id") REFERENCES "public"."chats"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_chats_fk" FOREIGN KEY ("chats_id") REFERENCES "public"."chats"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "leads_chat_idx" ON "leads" USING btree ("chat_id");
  CREATE INDEX "payload_locked_documents_rels_chats_id_idx" ON "payload_locked_documents_rels" USING btree ("chats_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "chats_messages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "chats" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "chats_messages" CASCADE;
  DROP TABLE "chats" CASCADE;
  ALTER TABLE "leads" DROP CONSTRAINT "leads_chat_id_chats_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_chats_fk";
  
  ALTER TABLE "leads" ALTER COLUMN "intent" SET DATA TYPE text;
  ALTER TABLE "leads" ALTER COLUMN "intent" SET DEFAULT 'consultation'::text;
  DROP TYPE "public"."enum_leads_intent";
  CREATE TYPE "public"."enum_leads_intent" AS ENUM('consultation', 'callback', 'viewing', 'brochure', 'listing-enquiry');
  ALTER TABLE "leads" ALTER COLUMN "intent" SET DEFAULT 'consultation'::"public"."enum_leads_intent";
  ALTER TABLE "leads" ALTER COLUMN "intent" SET DATA TYPE "public"."enum_leads_intent" USING "intent"::"public"."enum_leads_intent";
  DROP INDEX "leads_chat_idx";
  DROP INDEX "payload_locked_documents_rels_chats_id_idx";
  ALTER TABLE "leads" DROP COLUMN "chat_id";
  ALTER TABLE "navigation" DROP COLUMN "ai_chat_enabled";
  ALTER TABLE "navigation" DROP COLUMN "ai_chat_handoff_to_whats_app";
  ALTER TABLE "navigation" DROP COLUMN "ai_chat_capture_lead";
  ALTER TABLE "navigation_locales" DROP COLUMN "ai_chat_launcher_label";
  ALTER TABLE "navigation_locales" DROP COLUMN "ai_chat_greeting";
  ALTER TABLE "navigation_locales" DROP COLUMN "ai_chat_instructions";
  ALTER TABLE "_navigation_v" DROP COLUMN "version_ai_chat_enabled";
  ALTER TABLE "_navigation_v" DROP COLUMN "version_ai_chat_handoff_to_whats_app";
  ALTER TABLE "_navigation_v" DROP COLUMN "version_ai_chat_capture_lead";
  ALTER TABLE "_navigation_v_locales" DROP COLUMN "version_ai_chat_launcher_label";
  ALTER TABLE "_navigation_v_locales" DROP COLUMN "version_ai_chat_greeting";
  ALTER TABLE "_navigation_v_locales" DROP COLUMN "version_ai_chat_instructions";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "chats_id";
  DROP TYPE "public"."enum_chats_messages_role";
  DROP TYPE "public"."enum_chats_status";`)
}
