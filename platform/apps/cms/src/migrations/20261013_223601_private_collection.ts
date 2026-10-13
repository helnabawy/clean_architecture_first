import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_themes_preset" ADD VALUE 'privateCollection' BEFORE 'paintedHull';
  ALTER TYPE "public"."enum_themes_font_pairing" ADD VALUE 'collection' BEFORE 'hull';
  ALTER TYPE "public"."enum__themes_v_version_preset" ADD VALUE 'privateCollection' BEFORE 'paintedHull';
  ALTER TYPE "public"."enum__themes_v_version_font_pairing" ADD VALUE 'collection' BEFORE 'hull';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "themes" ALTER COLUMN "preset" SET DATA TYPE text;
  DROP TYPE "public"."enum_themes_preset";
  CREATE TYPE "public"."enum_themes_preset" AS ENUM('paintedHull', 'coastal', 'desertStone', 'marinaNight');
  ALTER TABLE "themes" ALTER COLUMN "preset" SET DATA TYPE "public"."enum_themes_preset" USING "preset"::"public"."enum_themes_preset";
  ALTER TABLE "themes" ALTER COLUMN "font_pairing" SET DATA TYPE text;
  ALTER TABLE "themes" ALTER COLUMN "font_pairing" SET DEFAULT 'plex'::text;
  DROP TYPE "public"."enum_themes_font_pairing";
  CREATE TYPE "public"."enum_themes_font_pairing" AS ENUM('hull', 'plex', 'readex', 'classic', 'alexandria');
  ALTER TABLE "themes" ALTER COLUMN "font_pairing" SET DEFAULT 'plex'::"public"."enum_themes_font_pairing";
  ALTER TABLE "themes" ALTER COLUMN "font_pairing" SET DATA TYPE "public"."enum_themes_font_pairing" USING "font_pairing"::"public"."enum_themes_font_pairing";
  ALTER TABLE "_themes_v" ALTER COLUMN "version_preset" SET DATA TYPE text;
  DROP TYPE "public"."enum__themes_v_version_preset";
  CREATE TYPE "public"."enum__themes_v_version_preset" AS ENUM('paintedHull', 'coastal', 'desertStone', 'marinaNight');
  ALTER TABLE "_themes_v" ALTER COLUMN "version_preset" SET DATA TYPE "public"."enum__themes_v_version_preset" USING "version_preset"::"public"."enum__themes_v_version_preset";
  ALTER TABLE "_themes_v" ALTER COLUMN "version_font_pairing" SET DATA TYPE text;
  ALTER TABLE "_themes_v" ALTER COLUMN "version_font_pairing" SET DEFAULT 'plex'::text;
  DROP TYPE "public"."enum__themes_v_version_font_pairing";
  CREATE TYPE "public"."enum__themes_v_version_font_pairing" AS ENUM('hull', 'plex', 'readex', 'classic', 'alexandria');
  ALTER TABLE "_themes_v" ALTER COLUMN "version_font_pairing" SET DEFAULT 'plex'::"public"."enum__themes_v_version_font_pairing";
  ALTER TABLE "_themes_v" ALTER COLUMN "version_font_pairing" SET DATA TYPE "public"."enum__themes_v_version_font_pairing" USING "version_font_pairing"::"public"."enum__themes_v_version_font_pairing";`)
}
