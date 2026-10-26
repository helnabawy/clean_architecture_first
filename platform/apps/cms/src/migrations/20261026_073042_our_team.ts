import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "agents" ADD COLUMN "order" numeric;
  ALTER TABLE "_agents_v" ADD COLUMN "version_order" numeric;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "agents" DROP COLUMN "order";
  ALTER TABLE "_agents_v" DROP COLUMN "version_order";`)
}
