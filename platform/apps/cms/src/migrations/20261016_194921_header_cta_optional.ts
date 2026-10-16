import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "navigation" ADD COLUMN "header_cta_enabled" boolean DEFAULT true;
  ALTER TABLE "_navigation_v" ADD COLUMN "version_header_cta_enabled" boolean DEFAULT true;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "navigation" DROP COLUMN "header_cta_enabled";
  ALTER TABLE "_navigation_v" DROP COLUMN "version_header_cta_enabled";`)
}
