import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_reviews_aggregate_source" AS ENUM('google', 'manual', 'propertyfinder', 'bayut');
  CREATE TYPE "public"."enum_pages_blocks_video_variant" AS ENUM('full', 'contained');
  CREATE TYPE "public"."enum_pages_blocks_image_band_variant" AS ENUM('full', 'contained');
  CREATE TYPE "public"."enum_pages_blocks_image_band_link_link_type" AS ENUM('internal', 'custom', 'whatsapp', 'phone');
  CREATE TYPE "public"."enum__pages_v_blocks_reviews_aggregate_source" AS ENUM('google', 'manual', 'propertyfinder', 'bayut');
  CREATE TYPE "public"."enum__pages_v_blocks_video_variant" AS ENUM('full', 'contained');
  CREATE TYPE "public"."enum__pages_v_blocks_image_band_variant" AS ENUM('full', 'contained');
  CREATE TYPE "public"."enum__pages_v_blocks_image_band_link_link_type" AS ENUM('internal', 'custom', 'whatsapp', 'phone');
  ALTER TYPE "public"."enum_themes_preset" ADD VALUE 'laMaison' BEFORE 'filteredLight';
  ALTER TYPE "public"."enum_themes_font_pairing" ADD VALUE 'maison' BEFORE 'collection';
  ALTER TYPE "public"."enum__themes_v_version_preset" ADD VALUE 'laMaison' BEFORE 'filteredLight';
  ALTER TYPE "public"."enum__themes_v_version_font_pairing" ADD VALUE 'maison' BEFORE 'collection';
  CREATE TABLE "pages_blocks_video" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_video_variant" DEFAULT 'full',
  	"video_id" integer,
  	"poster_id" integer,
  	"embed_url" varchar,
  	"autoplay" boolean DEFAULT false,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_video_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_image_band" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_image_band_variant" DEFAULT 'contained',
  	"media_id" integer,
  	"link_link_type" "enum_pages_blocks_image_band_link_link_type" DEFAULT 'internal',
  	"link_link_url" varchar,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_image_band_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"caption" varchar,
  	"link_link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_video" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_video_variant" DEFAULT 'full',
  	"video_id" integer,
  	"poster_id" integer,
  	"embed_url" varchar,
  	"autoplay" boolean DEFAULT false,
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_video_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_image_band" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_image_band_variant" DEFAULT 'contained',
  	"media_id" integer,
  	"link_link_type" "enum__pages_v_blocks_image_band_link_link_type" DEFAULT 'internal',
  	"link_link_url" varchar,
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_image_band_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"caption" varchar,
  	"link_link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "developers_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"as_of" timestamp(3) with time zone,
  	"source" varchar
  );
  
  CREATE TABLE "developers_facts_locales" (
  	"label" varchar,
  	"value" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "developers_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "developers_faqs_locales" (
  	"question" varchar,
  	"answer" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "_developers_v_version_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"as_of" timestamp(3) with time zone,
  	"source" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_developers_v_version_facts_locales" (
  	"label" varchar,
  	"value" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_developers_v_version_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_developers_v_version_faqs_locales" (
  	"question" varchar,
  	"answer" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "pages_blocks_reviews" ADD COLUMN "aggregate_score" numeric;
  ALTER TABLE "pages_blocks_reviews" ADD COLUMN "aggregate_count" numeric;
  ALTER TABLE "pages_blocks_reviews" ADD COLUMN "aggregate_source" "enum_pages_blocks_reviews_aggregate_source" DEFAULT 'google';
  ALTER TABLE "pages_blocks_reviews" ADD COLUMN "aggregate_profile_name" varchar;
  ALTER TABLE "pages_blocks_reviews" ADD COLUMN "aggregate_profile_url" varchar;
  ALTER TABLE "pages_blocks_lead_form" ADD COLUMN "portrait_id" integer;
  ALTER TABLE "_pages_v_blocks_reviews" ADD COLUMN "aggregate_score" numeric;
  ALTER TABLE "_pages_v_blocks_reviews" ADD COLUMN "aggregate_count" numeric;
  ALTER TABLE "_pages_v_blocks_reviews" ADD COLUMN "aggregate_source" "enum__pages_v_blocks_reviews_aggregate_source" DEFAULT 'google';
  ALTER TABLE "_pages_v_blocks_reviews" ADD COLUMN "aggregate_profile_name" varchar;
  ALTER TABLE "_pages_v_blocks_reviews" ADD COLUMN "aggregate_profile_url" varchar;
  ALTER TABLE "_pages_v_blocks_lead_form" ADD COLUMN "portrait_id" integer;
  ALTER TABLE "developers" ADD COLUMN "cover_id" integer;
  ALTER TABLE "_developers_v" ADD COLUMN "version_cover_id" integer;
  ALTER TABLE "posts" ADD COLUMN "cover_url" varchar;
  ALTER TABLE "posts_locales" ADD COLUMN "cover_alt" varchar;
  ALTER TABLE "_posts_v" ADD COLUMN "version_cover_url" varchar;
  ALTER TABLE "_posts_v_locales" ADD COLUMN "version_cover_alt" varchar;
  ALTER TABLE "testimonials" ADD COLUMN "photo_id" integer;
  ALTER TABLE "pages_blocks_video" ADD CONSTRAINT "pages_blocks_video_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_video" ADD CONSTRAINT "pages_blocks_video_poster_id_media_id_fk" FOREIGN KEY ("poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_video" ADD CONSTRAINT "pages_blocks_video_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_video_locales" ADD CONSTRAINT "pages_blocks_video_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_video"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_image_band" ADD CONSTRAINT "pages_blocks_image_band_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_image_band" ADD CONSTRAINT "pages_blocks_image_band_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_image_band_locales" ADD CONSTRAINT "pages_blocks_image_band_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_image_band"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_video" ADD CONSTRAINT "_pages_v_blocks_video_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_video" ADD CONSTRAINT "_pages_v_blocks_video_poster_id_media_id_fk" FOREIGN KEY ("poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_video" ADD CONSTRAINT "_pages_v_blocks_video_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_video_locales" ADD CONSTRAINT "_pages_v_blocks_video_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_video"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_image_band" ADD CONSTRAINT "_pages_v_blocks_image_band_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_image_band" ADD CONSTRAINT "_pages_v_blocks_image_band_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_image_band_locales" ADD CONSTRAINT "_pages_v_blocks_image_band_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_image_band"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "developers_facts" ADD CONSTRAINT "developers_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."developers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "developers_facts_locales" ADD CONSTRAINT "developers_facts_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."developers_facts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "developers_faqs" ADD CONSTRAINT "developers_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."developers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "developers_faqs_locales" ADD CONSTRAINT "developers_faqs_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."developers_faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_developers_v_version_facts" ADD CONSTRAINT "_developers_v_version_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_developers_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_developers_v_version_facts_locales" ADD CONSTRAINT "_developers_v_version_facts_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_developers_v_version_facts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_developers_v_version_faqs" ADD CONSTRAINT "_developers_v_version_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_developers_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_developers_v_version_faqs_locales" ADD CONSTRAINT "_developers_v_version_faqs_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_developers_v_version_faqs"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_video_order_idx" ON "pages_blocks_video" USING btree ("_order");
  CREATE INDEX "pages_blocks_video_parent_id_idx" ON "pages_blocks_video" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_video_path_idx" ON "pages_blocks_video" USING btree ("_path");
  CREATE INDEX "pages_blocks_video_video_idx" ON "pages_blocks_video" USING btree ("video_id");
  CREATE INDEX "pages_blocks_video_poster_idx" ON "pages_blocks_video" USING btree ("poster_id");
  CREATE UNIQUE INDEX "pages_blocks_video_locales_locale_parent_id_unique" ON "pages_blocks_video_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_image_band_order_idx" ON "pages_blocks_image_band" USING btree ("_order");
  CREATE INDEX "pages_blocks_image_band_parent_id_idx" ON "pages_blocks_image_band" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_image_band_path_idx" ON "pages_blocks_image_band" USING btree ("_path");
  CREATE INDEX "pages_blocks_image_band_media_idx" ON "pages_blocks_image_band" USING btree ("media_id");
  CREATE UNIQUE INDEX "pages_blocks_image_band_locales_locale_parent_id_unique" ON "pages_blocks_image_band_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_video_order_idx" ON "_pages_v_blocks_video" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_video_parent_id_idx" ON "_pages_v_blocks_video" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_video_path_idx" ON "_pages_v_blocks_video" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_video_video_idx" ON "_pages_v_blocks_video" USING btree ("video_id");
  CREATE INDEX "_pages_v_blocks_video_poster_idx" ON "_pages_v_blocks_video" USING btree ("poster_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_video_locales_locale_parent_id_unique" ON "_pages_v_blocks_video_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_image_band_order_idx" ON "_pages_v_blocks_image_band" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_image_band_parent_id_idx" ON "_pages_v_blocks_image_band" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_image_band_path_idx" ON "_pages_v_blocks_image_band" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_image_band_media_idx" ON "_pages_v_blocks_image_band" USING btree ("media_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_image_band_locales_locale_parent_id_unique" ON "_pages_v_blocks_image_band_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "developers_facts_order_idx" ON "developers_facts" USING btree ("_order");
  CREATE INDEX "developers_facts_parent_id_idx" ON "developers_facts" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "developers_facts_locales_locale_parent_id_unique" ON "developers_facts_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "developers_faqs_order_idx" ON "developers_faqs" USING btree ("_order");
  CREATE INDEX "developers_faqs_parent_id_idx" ON "developers_faqs" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "developers_faqs_locales_locale_parent_id_unique" ON "developers_faqs_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_developers_v_version_facts_order_idx" ON "_developers_v_version_facts" USING btree ("_order");
  CREATE INDEX "_developers_v_version_facts_parent_id_idx" ON "_developers_v_version_facts" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_developers_v_version_facts_locales_locale_parent_id_unique" ON "_developers_v_version_facts_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_developers_v_version_faqs_order_idx" ON "_developers_v_version_faqs" USING btree ("_order");
  CREATE INDEX "_developers_v_version_faqs_parent_id_idx" ON "_developers_v_version_faqs" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_developers_v_version_faqs_locales_locale_parent_id_unique" ON "_developers_v_version_faqs_locales" USING btree ("_locale","_parent_id");
  ALTER TABLE "pages_blocks_lead_form" ADD CONSTRAINT "pages_blocks_lead_form_portrait_id_media_id_fk" FOREIGN KEY ("portrait_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_lead_form" ADD CONSTRAINT "_pages_v_blocks_lead_form_portrait_id_media_id_fk" FOREIGN KEY ("portrait_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "developers" ADD CONSTRAINT "developers_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_developers_v" ADD CONSTRAINT "_developers_v_version_cover_id_media_id_fk" FOREIGN KEY ("version_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_lead_form_portrait_idx" ON "pages_blocks_lead_form" USING btree ("portrait_id");
  CREATE INDEX "_pages_v_blocks_lead_form_portrait_idx" ON "_pages_v_blocks_lead_form" USING btree ("portrait_id");
  CREATE INDEX "developers_cover_idx" ON "developers" USING btree ("cover_id");
  CREATE INDEX "_developers_v_version_version_cover_idx" ON "_developers_v" USING btree ("version_cover_id");
  CREATE INDEX "testimonials_photo_idx" ON "testimonials" USING btree ("photo_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_video" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_video_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_image_band" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_image_band_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_video" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_video_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_image_band" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_image_band_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "developers_facts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "developers_facts_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "developers_faqs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "developers_faqs_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_developers_v_version_facts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_developers_v_version_facts_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_developers_v_version_faqs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_developers_v_version_faqs_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_video" CASCADE;
  DROP TABLE "pages_blocks_video_locales" CASCADE;
  DROP TABLE "pages_blocks_image_band" CASCADE;
  DROP TABLE "pages_blocks_image_band_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_video" CASCADE;
  DROP TABLE "_pages_v_blocks_video_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_image_band" CASCADE;
  DROP TABLE "_pages_v_blocks_image_band_locales" CASCADE;
  DROP TABLE "developers_facts" CASCADE;
  DROP TABLE "developers_facts_locales" CASCADE;
  DROP TABLE "developers_faqs" CASCADE;
  DROP TABLE "developers_faqs_locales" CASCADE;
  DROP TABLE "_developers_v_version_facts" CASCADE;
  DROP TABLE "_developers_v_version_facts_locales" CASCADE;
  DROP TABLE "_developers_v_version_faqs" CASCADE;
  DROP TABLE "_developers_v_version_faqs_locales" CASCADE;
  ALTER TABLE "pages_blocks_lead_form" DROP CONSTRAINT "pages_blocks_lead_form_portrait_id_media_id_fk";
  
  ALTER TABLE "_pages_v_blocks_lead_form" DROP CONSTRAINT "_pages_v_blocks_lead_form_portrait_id_media_id_fk";
  
  ALTER TABLE "developers" DROP CONSTRAINT "developers_cover_id_media_id_fk";
  
  ALTER TABLE "_developers_v" DROP CONSTRAINT "_developers_v_version_cover_id_media_id_fk";
  
  ALTER TABLE "testimonials" DROP CONSTRAINT "testimonials_photo_id_media_id_fk";
  
  ALTER TABLE "themes" ALTER COLUMN "preset" SET DATA TYPE text;
  DROP TYPE "public"."enum_themes_preset";
  CREATE TYPE "public"."enum_themes_preset" AS ENUM('filteredLight', 'privateCollection', 'paintedHull', 'coastal', 'desertStone', 'marinaNight');
  ALTER TABLE "themes" ALTER COLUMN "preset" SET DATA TYPE "public"."enum_themes_preset" USING "preset"::"public"."enum_themes_preset";
  ALTER TABLE "themes" ALTER COLUMN "font_pairing" SET DATA TYPE text;
  ALTER TABLE "themes" ALTER COLUMN "font_pairing" SET DEFAULT 'plex'::text;
  DROP TYPE "public"."enum_themes_font_pairing";
  CREATE TYPE "public"."enum_themes_font_pairing" AS ENUM('filtered', 'collection', 'hull', 'plex', 'readex', 'classic', 'alexandria');
  ALTER TABLE "themes" ALTER COLUMN "font_pairing" SET DEFAULT 'plex'::"public"."enum_themes_font_pairing";
  ALTER TABLE "themes" ALTER COLUMN "font_pairing" SET DATA TYPE "public"."enum_themes_font_pairing" USING "font_pairing"::"public"."enum_themes_font_pairing";
  ALTER TABLE "_themes_v" ALTER COLUMN "version_preset" SET DATA TYPE text;
  DROP TYPE "public"."enum__themes_v_version_preset";
  CREATE TYPE "public"."enum__themes_v_version_preset" AS ENUM('filteredLight', 'privateCollection', 'paintedHull', 'coastal', 'desertStone', 'marinaNight');
  ALTER TABLE "_themes_v" ALTER COLUMN "version_preset" SET DATA TYPE "public"."enum__themes_v_version_preset" USING "version_preset"::"public"."enum__themes_v_version_preset";
  ALTER TABLE "_themes_v" ALTER COLUMN "version_font_pairing" SET DATA TYPE text;
  ALTER TABLE "_themes_v" ALTER COLUMN "version_font_pairing" SET DEFAULT 'plex'::text;
  DROP TYPE "public"."enum__themes_v_version_font_pairing";
  CREATE TYPE "public"."enum__themes_v_version_font_pairing" AS ENUM('filtered', 'collection', 'hull', 'plex', 'readex', 'classic', 'alexandria');
  ALTER TABLE "_themes_v" ALTER COLUMN "version_font_pairing" SET DEFAULT 'plex'::"public"."enum__themes_v_version_font_pairing";
  ALTER TABLE "_themes_v" ALTER COLUMN "version_font_pairing" SET DATA TYPE "public"."enum__themes_v_version_font_pairing" USING "version_font_pairing"::"public"."enum__themes_v_version_font_pairing";
  DROP INDEX "pages_blocks_lead_form_portrait_idx";
  DROP INDEX "_pages_v_blocks_lead_form_portrait_idx";
  DROP INDEX "developers_cover_idx";
  DROP INDEX "_developers_v_version_version_cover_idx";
  DROP INDEX "testimonials_photo_idx";
  ALTER TABLE "pages_blocks_reviews" DROP COLUMN "aggregate_score";
  ALTER TABLE "pages_blocks_reviews" DROP COLUMN "aggregate_count";
  ALTER TABLE "pages_blocks_reviews" DROP COLUMN "aggregate_source";
  ALTER TABLE "pages_blocks_reviews" DROP COLUMN "aggregate_profile_name";
  ALTER TABLE "pages_blocks_reviews" DROP COLUMN "aggregate_profile_url";
  ALTER TABLE "pages_blocks_lead_form" DROP COLUMN "portrait_id";
  ALTER TABLE "_pages_v_blocks_reviews" DROP COLUMN "aggregate_score";
  ALTER TABLE "_pages_v_blocks_reviews" DROP COLUMN "aggregate_count";
  ALTER TABLE "_pages_v_blocks_reviews" DROP COLUMN "aggregate_source";
  ALTER TABLE "_pages_v_blocks_reviews" DROP COLUMN "aggregate_profile_name";
  ALTER TABLE "_pages_v_blocks_reviews" DROP COLUMN "aggregate_profile_url";
  ALTER TABLE "_pages_v_blocks_lead_form" DROP COLUMN "portrait_id";
  ALTER TABLE "developers" DROP COLUMN "cover_id";
  ALTER TABLE "_developers_v" DROP COLUMN "version_cover_id";
  ALTER TABLE "posts" DROP COLUMN "cover_url";
  ALTER TABLE "posts_locales" DROP COLUMN "cover_alt";
  ALTER TABLE "_posts_v" DROP COLUMN "version_cover_url";
  ALTER TABLE "_posts_v_locales" DROP COLUMN "version_cover_alt";
  ALTER TABLE "testimonials" DROP COLUMN "photo_id";
  DROP TYPE "public"."enum_pages_blocks_reviews_aggregate_source";
  DROP TYPE "public"."enum_pages_blocks_video_variant";
  DROP TYPE "public"."enum_pages_blocks_image_band_variant";
  DROP TYPE "public"."enum_pages_blocks_image_band_link_link_type";
  DROP TYPE "public"."enum__pages_v_blocks_reviews_aggregate_source";
  DROP TYPE "public"."enum__pages_v_blocks_video_variant";
  DROP TYPE "public"."enum__pages_v_blocks_image_band_variant";
  DROP TYPE "public"."enum__pages_v_blocks_image_band_link_link_type";`)
}
