import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" ADD COLUMN "lead_assignee_id" integer;
  ALTER TABLE "_pages_v" ADD COLUMN "version_lead_assignee_id" integer;
  ALTER TABLE "leads" ADD COLUMN "campaign_id" integer;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_lead_assignee_id_users_id_fk" FOREIGN KEY ("lead_assignee_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_lead_assignee_id_users_id_fk" FOREIGN KEY ("version_lead_assignee_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "leads" ADD CONSTRAINT "leads_campaign_id_pages_id_fk" FOREIGN KEY ("campaign_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_lead_assignee_idx" ON "pages" USING btree ("lead_assignee_id");
  CREATE INDEX "_pages_v_version_version_lead_assignee_idx" ON "_pages_v" USING btree ("version_lead_assignee_id");
  CREATE INDEX "leads_campaign_idx" ON "leads" USING btree ("campaign_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" DROP CONSTRAINT "pages_lead_assignee_id_users_id_fk";
  
  ALTER TABLE "_pages_v" DROP CONSTRAINT "_pages_v_version_lead_assignee_id_users_id_fk";
  
  ALTER TABLE "leads" DROP CONSTRAINT "leads_campaign_id_pages_id_fk";
  
  DROP INDEX "pages_lead_assignee_idx";
  DROP INDEX "_pages_v_version_version_lead_assignee_idx";
  DROP INDEX "leads_campaign_idx";
  ALTER TABLE "pages" DROP COLUMN "lead_assignee_id";
  ALTER TABLE "_pages_v" DROP COLUMN "version_lead_assignee_id";
  ALTER TABLE "leads" DROP COLUMN "campaign_id";`)
}
