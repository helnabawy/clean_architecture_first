import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_reviews" ADD COLUMN "google_place_id" varchar;
  ALTER TABLE "_pages_v_blocks_reviews" ADD COLUMN "google_place_id" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_reviews" DROP COLUMN "google_place_id";
  ALTER TABLE "_pages_v_blocks_reviews" DROP COLUMN "google_place_id";`)
}
