import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_project_hero_variant" AS ENUM('split', 'full');
  CREATE TYPE "public"."enum_pages_blocks_unit_schedule_variant" AS ENUM('register', 'cards');
  CREATE TYPE "public"."enum__pages_v_blocks_project_hero_variant" AS ENUM('split', 'full');
  CREATE TYPE "public"."enum__pages_v_blocks_unit_schedule_variant" AS ENUM('register', 'cards');
  CREATE TYPE "public"."enum_leads_context_reason" AS ENUM('invest', 'live');
  ALTER TYPE "public"."enum_pages_template" ADD VALUE 'campaign';
  ALTER TYPE "public"."enum__pages_v_version_template" ADD VALUE 'campaign';
  CREATE TABLE "pages_blocks_project_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_project_hero_variant" DEFAULT 'split',
  	"media_id" integer,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_project_hero_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_incentives" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_incentives_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_unit_schedule" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_unit_schedule_variant" DEFAULT 'register',
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_unit_schedule_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_payment_plan" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_payment_plan_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_amenity_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_amenity_groups_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_project_location" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"media_id" integer,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_project_location_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_project_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_project_hero_variant" DEFAULT 'split',
  	"media_id" integer,
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_project_hero_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_incentives" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_incentives_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_unit_schedule" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_unit_schedule_variant" DEFAULT 'register',
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_unit_schedule_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_payment_plan" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_payment_plan_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_amenity_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_amenity_groups_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_project_location" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"media_id" integer,
  	"hidden" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_project_location_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "projects_incentives" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "projects_incentives_locales" (
  	"figure" varchar,
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "projects_amenity_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer
  );
  
  CREATE TABLE "projects_amenity_groups_locales" (
  	"title" varchar,
  	"items" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "_projects_v_version_incentives" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_version_incentives_locales" (
  	"figure" varchar,
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_projects_v_version_amenity_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_version_amenity_groups_locales" (
  	"title" varchar,
  	"items" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "pages" ADD COLUMN "project_id" integer;
  ALTER TABLE "_pages_v" ADD COLUMN "version_project_id" integer;
  ALTER TABLE "projects_unit_types" ADD COLUMN "plot_size" numeric;
  ALTER TABLE "projects_unit_types" ADD COLUMN "total_units" numeric;
  ALTER TABLE "projects_unit_types" ADD COLUMN "image_id" integer;
  ALTER TABLE "projects_unit_types_locales" ADD COLUMN "category" varchar;
  ALTER TABLE "projects_payment_plan_locales" ADD COLUMN "when" varchar;
  ALTER TABLE "projects" ADD COLUMN "paint" varchar;
  ALTER TABLE "projects_locales" ADD COLUMN "logo_id" integer;
  ALTER TABLE "_projects_v_version_unit_types" ADD COLUMN "plot_size" numeric;
  ALTER TABLE "_projects_v_version_unit_types" ADD COLUMN "total_units" numeric;
  ALTER TABLE "_projects_v_version_unit_types" ADD COLUMN "image_id" integer;
  ALTER TABLE "_projects_v_version_unit_types_locales" ADD COLUMN "category" varchar;
  ALTER TABLE "_projects_v_version_payment_plan_locales" ADD COLUMN "when" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_paint" varchar;
  ALTER TABLE "_projects_v_locales" ADD COLUMN "version_logo_id" integer;
  ALTER TABLE "leads" ADD COLUMN "context_reason" "enum_leads_context_reason";
  ALTER TABLE "pages_blocks_project_hero" ADD CONSTRAINT "pages_blocks_project_hero_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_project_hero" ADD CONSTRAINT "pages_blocks_project_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_project_hero_locales" ADD CONSTRAINT "pages_blocks_project_hero_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_project_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_incentives" ADD CONSTRAINT "pages_blocks_incentives_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_incentives_locales" ADD CONSTRAINT "pages_blocks_incentives_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_incentives"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_unit_schedule" ADD CONSTRAINT "pages_blocks_unit_schedule_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_unit_schedule_locales" ADD CONSTRAINT "pages_blocks_unit_schedule_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_unit_schedule"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_payment_plan" ADD CONSTRAINT "pages_blocks_payment_plan_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_payment_plan_locales" ADD CONSTRAINT "pages_blocks_payment_plan_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_payment_plan"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_amenity_groups" ADD CONSTRAINT "pages_blocks_amenity_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_amenity_groups_locales" ADD CONSTRAINT "pages_blocks_amenity_groups_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_amenity_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_project_location" ADD CONSTRAINT "pages_blocks_project_location_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_project_location" ADD CONSTRAINT "pages_blocks_project_location_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_project_location_locales" ADD CONSTRAINT "pages_blocks_project_location_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_project_location"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_project_hero" ADD CONSTRAINT "_pages_v_blocks_project_hero_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_project_hero" ADD CONSTRAINT "_pages_v_blocks_project_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_project_hero_locales" ADD CONSTRAINT "_pages_v_blocks_project_hero_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_project_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_incentives" ADD CONSTRAINT "_pages_v_blocks_incentives_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_incentives_locales" ADD CONSTRAINT "_pages_v_blocks_incentives_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_incentives"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_unit_schedule" ADD CONSTRAINT "_pages_v_blocks_unit_schedule_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_unit_schedule_locales" ADD CONSTRAINT "_pages_v_blocks_unit_schedule_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_unit_schedule"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_payment_plan" ADD CONSTRAINT "_pages_v_blocks_payment_plan_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_payment_plan_locales" ADD CONSTRAINT "_pages_v_blocks_payment_plan_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_payment_plan"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_amenity_groups" ADD CONSTRAINT "_pages_v_blocks_amenity_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_amenity_groups_locales" ADD CONSTRAINT "_pages_v_blocks_amenity_groups_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_amenity_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_project_location" ADD CONSTRAINT "_pages_v_blocks_project_location_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_project_location" ADD CONSTRAINT "_pages_v_blocks_project_location_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_project_location_locales" ADD CONSTRAINT "_pages_v_blocks_project_location_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_project_location"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_incentives" ADD CONSTRAINT "projects_incentives_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_incentives_locales" ADD CONSTRAINT "projects_incentives_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_incentives"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_amenity_groups" ADD CONSTRAINT "projects_amenity_groups_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_amenity_groups" ADD CONSTRAINT "projects_amenity_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_amenity_groups_locales" ADD CONSTRAINT "projects_amenity_groups_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_amenity_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_version_incentives" ADD CONSTRAINT "_projects_v_version_incentives_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_version_incentives_locales" ADD CONSTRAINT "_projects_v_version_incentives_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_version_incentives"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_version_amenity_groups" ADD CONSTRAINT "_projects_v_version_amenity_groups_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_version_amenity_groups" ADD CONSTRAINT "_projects_v_version_amenity_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_version_amenity_groups_locales" ADD CONSTRAINT "_projects_v_version_amenity_groups_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_version_amenity_groups"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_project_hero_order_idx" ON "pages_blocks_project_hero" USING btree ("_order");
  CREATE INDEX "pages_blocks_project_hero_parent_id_idx" ON "pages_blocks_project_hero" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_project_hero_path_idx" ON "pages_blocks_project_hero" USING btree ("_path");
  CREATE INDEX "pages_blocks_project_hero_media_idx" ON "pages_blocks_project_hero" USING btree ("media_id");
  CREATE UNIQUE INDEX "pages_blocks_project_hero_locales_locale_parent_id_unique" ON "pages_blocks_project_hero_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_incentives_order_idx" ON "pages_blocks_incentives" USING btree ("_order");
  CREATE INDEX "pages_blocks_incentives_parent_id_idx" ON "pages_blocks_incentives" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_incentives_path_idx" ON "pages_blocks_incentives" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_incentives_locales_locale_parent_id_unique" ON "pages_blocks_incentives_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_unit_schedule_order_idx" ON "pages_blocks_unit_schedule" USING btree ("_order");
  CREATE INDEX "pages_blocks_unit_schedule_parent_id_idx" ON "pages_blocks_unit_schedule" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_unit_schedule_path_idx" ON "pages_blocks_unit_schedule" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_unit_schedule_locales_locale_parent_id_unique" ON "pages_blocks_unit_schedule_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_payment_plan_order_idx" ON "pages_blocks_payment_plan" USING btree ("_order");
  CREATE INDEX "pages_blocks_payment_plan_parent_id_idx" ON "pages_blocks_payment_plan" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_payment_plan_path_idx" ON "pages_blocks_payment_plan" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_payment_plan_locales_locale_parent_id_unique" ON "pages_blocks_payment_plan_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_amenity_groups_order_idx" ON "pages_blocks_amenity_groups" USING btree ("_order");
  CREATE INDEX "pages_blocks_amenity_groups_parent_id_idx" ON "pages_blocks_amenity_groups" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_amenity_groups_path_idx" ON "pages_blocks_amenity_groups" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_amenity_groups_locales_locale_parent_id_unique" ON "pages_blocks_amenity_groups_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_project_location_order_idx" ON "pages_blocks_project_location" USING btree ("_order");
  CREATE INDEX "pages_blocks_project_location_parent_id_idx" ON "pages_blocks_project_location" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_project_location_path_idx" ON "pages_blocks_project_location" USING btree ("_path");
  CREATE INDEX "pages_blocks_project_location_media_idx" ON "pages_blocks_project_location" USING btree ("media_id");
  CREATE UNIQUE INDEX "pages_blocks_project_location_locales_locale_parent_id_uniqu" ON "pages_blocks_project_location_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_project_hero_order_idx" ON "_pages_v_blocks_project_hero" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_project_hero_parent_id_idx" ON "_pages_v_blocks_project_hero" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_project_hero_path_idx" ON "_pages_v_blocks_project_hero" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_project_hero_media_idx" ON "_pages_v_blocks_project_hero" USING btree ("media_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_project_hero_locales_locale_parent_id_unique" ON "_pages_v_blocks_project_hero_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_incentives_order_idx" ON "_pages_v_blocks_incentives" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_incentives_parent_id_idx" ON "_pages_v_blocks_incentives" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_incentives_path_idx" ON "_pages_v_blocks_incentives" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_incentives_locales_locale_parent_id_unique" ON "_pages_v_blocks_incentives_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_unit_schedule_order_idx" ON "_pages_v_blocks_unit_schedule" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_unit_schedule_parent_id_idx" ON "_pages_v_blocks_unit_schedule" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_unit_schedule_path_idx" ON "_pages_v_blocks_unit_schedule" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_unit_schedule_locales_locale_parent_id_uniqu" ON "_pages_v_blocks_unit_schedule_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_payment_plan_order_idx" ON "_pages_v_blocks_payment_plan" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_payment_plan_parent_id_idx" ON "_pages_v_blocks_payment_plan" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_payment_plan_path_idx" ON "_pages_v_blocks_payment_plan" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_payment_plan_locales_locale_parent_id_unique" ON "_pages_v_blocks_payment_plan_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_amenity_groups_order_idx" ON "_pages_v_blocks_amenity_groups" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_amenity_groups_parent_id_idx" ON "_pages_v_blocks_amenity_groups" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_amenity_groups_path_idx" ON "_pages_v_blocks_amenity_groups" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_amenity_groups_locales_locale_parent_id_uniq" ON "_pages_v_blocks_amenity_groups_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_project_location_order_idx" ON "_pages_v_blocks_project_location" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_project_location_parent_id_idx" ON "_pages_v_blocks_project_location" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_project_location_path_idx" ON "_pages_v_blocks_project_location" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_project_location_media_idx" ON "_pages_v_blocks_project_location" USING btree ("media_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_project_location_locales_locale_parent_id_un" ON "_pages_v_blocks_project_location_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "projects_incentives_order_idx" ON "projects_incentives" USING btree ("_order");
  CREATE INDEX "projects_incentives_parent_id_idx" ON "projects_incentives" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "projects_incentives_locales_locale_parent_id_unique" ON "projects_incentives_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "projects_amenity_groups_order_idx" ON "projects_amenity_groups" USING btree ("_order");
  CREATE INDEX "projects_amenity_groups_parent_id_idx" ON "projects_amenity_groups" USING btree ("_parent_id");
  CREATE INDEX "projects_amenity_groups_image_idx" ON "projects_amenity_groups" USING btree ("image_id");
  CREATE UNIQUE INDEX "projects_amenity_groups_locales_locale_parent_id_unique" ON "projects_amenity_groups_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_projects_v_version_incentives_order_idx" ON "_projects_v_version_incentives" USING btree ("_order");
  CREATE INDEX "_projects_v_version_incentives_parent_id_idx" ON "_projects_v_version_incentives" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_projects_v_version_incentives_locales_locale_parent_id_uniq" ON "_projects_v_version_incentives_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_projects_v_version_amenity_groups_order_idx" ON "_projects_v_version_amenity_groups" USING btree ("_order");
  CREATE INDEX "_projects_v_version_amenity_groups_parent_id_idx" ON "_projects_v_version_amenity_groups" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_version_amenity_groups_image_idx" ON "_projects_v_version_amenity_groups" USING btree ("image_id");
  CREATE UNIQUE INDEX "_projects_v_version_amenity_groups_locales_locale_parent_id_" ON "_projects_v_version_amenity_groups_locales" USING btree ("_locale","_parent_id");
  ALTER TABLE "pages" ADD CONSTRAINT "pages_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_project_id_projects_id_fk" FOREIGN KEY ("version_project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_unit_types" ADD CONSTRAINT "projects_unit_types_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_locales" ADD CONSTRAINT "projects_locales_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_version_unit_types" ADD CONSTRAINT "_projects_v_version_unit_types_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_locales" ADD CONSTRAINT "_projects_v_locales_version_logo_id_media_id_fk" FOREIGN KEY ("version_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_project_idx" ON "pages" USING btree ("project_id");
  CREATE INDEX "_pages_v_version_version_project_idx" ON "_pages_v" USING btree ("version_project_id");
  CREATE INDEX "projects_unit_types_image_idx" ON "projects_unit_types" USING btree ("image_id");
  CREATE INDEX "projects_logo_idx" ON "projects_locales" USING btree ("logo_id","_locale");
  CREATE INDEX "_projects_v_version_unit_types_image_idx" ON "_projects_v_version_unit_types" USING btree ("image_id");
  CREATE INDEX "_projects_v_version_version_logo_idx" ON "_projects_v_locales" USING btree ("version_logo_id","_locale");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_project_hero" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_project_hero_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_incentives" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_incentives_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_unit_schedule" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_unit_schedule_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_payment_plan" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_payment_plan_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_amenity_groups" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_amenity_groups_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_project_location" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_project_location_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_project_hero" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_project_hero_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_incentives" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_incentives_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_unit_schedule" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_unit_schedule_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_payment_plan" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_payment_plan_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_amenity_groups" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_amenity_groups_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_project_location" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_project_location_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_incentives" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_incentives_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_amenity_groups" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_amenity_groups_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_version_incentives" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_version_incentives_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_version_amenity_groups" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_version_amenity_groups_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_project_hero" CASCADE;
  DROP TABLE "pages_blocks_project_hero_locales" CASCADE;
  DROP TABLE "pages_blocks_incentives" CASCADE;
  DROP TABLE "pages_blocks_incentives_locales" CASCADE;
  DROP TABLE "pages_blocks_unit_schedule" CASCADE;
  DROP TABLE "pages_blocks_unit_schedule_locales" CASCADE;
  DROP TABLE "pages_blocks_payment_plan" CASCADE;
  DROP TABLE "pages_blocks_payment_plan_locales" CASCADE;
  DROP TABLE "pages_blocks_amenity_groups" CASCADE;
  DROP TABLE "pages_blocks_amenity_groups_locales" CASCADE;
  DROP TABLE "pages_blocks_project_location" CASCADE;
  DROP TABLE "pages_blocks_project_location_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_project_hero" CASCADE;
  DROP TABLE "_pages_v_blocks_project_hero_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_incentives" CASCADE;
  DROP TABLE "_pages_v_blocks_incentives_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_unit_schedule" CASCADE;
  DROP TABLE "_pages_v_blocks_unit_schedule_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_payment_plan" CASCADE;
  DROP TABLE "_pages_v_blocks_payment_plan_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_amenity_groups" CASCADE;
  DROP TABLE "_pages_v_blocks_amenity_groups_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_project_location" CASCADE;
  DROP TABLE "_pages_v_blocks_project_location_locales" CASCADE;
  DROP TABLE "projects_incentives" CASCADE;
  DROP TABLE "projects_incentives_locales" CASCADE;
  DROP TABLE "projects_amenity_groups" CASCADE;
  DROP TABLE "projects_amenity_groups_locales" CASCADE;
  DROP TABLE "_projects_v_version_incentives" CASCADE;
  DROP TABLE "_projects_v_version_incentives_locales" CASCADE;
  DROP TABLE "_projects_v_version_amenity_groups" CASCADE;
  DROP TABLE "_projects_v_version_amenity_groups_locales" CASCADE;
  ALTER TABLE "pages" DROP CONSTRAINT "pages_project_id_projects_id_fk";
  
  ALTER TABLE "_pages_v" DROP CONSTRAINT "_pages_v_version_project_id_projects_id_fk";
  
  ALTER TABLE "projects_unit_types" DROP CONSTRAINT "projects_unit_types_image_id_media_id_fk";
  
  ALTER TABLE "projects_locales" DROP CONSTRAINT "projects_locales_logo_id_media_id_fk";
  
  ALTER TABLE "_projects_v_version_unit_types" DROP CONSTRAINT "_projects_v_version_unit_types_image_id_media_id_fk";
  
  ALTER TABLE "_projects_v_locales" DROP CONSTRAINT "_projects_v_locales_version_logo_id_media_id_fk";
  
  ALTER TABLE "pages" ALTER COLUMN "template" SET DATA TYPE text;
  ALTER TABLE "pages" ALTER COLUMN "template" SET DEFAULT 'standard'::text;
  DROP TYPE "public"."enum_pages_template";
  CREATE TYPE "public"."enum_pages_template" AS ENUM('standard', 'legal', 'contact');
  ALTER TABLE "pages" ALTER COLUMN "template" SET DEFAULT 'standard'::"public"."enum_pages_template";
  ALTER TABLE "pages" ALTER COLUMN "template" SET DATA TYPE "public"."enum_pages_template" USING "template"::"public"."enum_pages_template";
  ALTER TABLE "_pages_v" ALTER COLUMN "version_template" SET DATA TYPE text;
  ALTER TABLE "_pages_v" ALTER COLUMN "version_template" SET DEFAULT 'standard'::text;
  DROP TYPE "public"."enum__pages_v_version_template";
  CREATE TYPE "public"."enum__pages_v_version_template" AS ENUM('standard', 'legal', 'contact');
  ALTER TABLE "_pages_v" ALTER COLUMN "version_template" SET DEFAULT 'standard'::"public"."enum__pages_v_version_template";
  ALTER TABLE "_pages_v" ALTER COLUMN "version_template" SET DATA TYPE "public"."enum__pages_v_version_template" USING "version_template"::"public"."enum__pages_v_version_template";
  DROP INDEX "pages_project_idx";
  DROP INDEX "_pages_v_version_version_project_idx";
  DROP INDEX "projects_unit_types_image_idx";
  DROP INDEX "projects_logo_idx";
  DROP INDEX "_projects_v_version_unit_types_image_idx";
  DROP INDEX "_projects_v_version_version_logo_idx";
  ALTER TABLE "pages" DROP COLUMN "project_id";
  ALTER TABLE "_pages_v" DROP COLUMN "version_project_id";
  ALTER TABLE "projects_unit_types" DROP COLUMN "plot_size";
  ALTER TABLE "projects_unit_types" DROP COLUMN "total_units";
  ALTER TABLE "projects_unit_types" DROP COLUMN "image_id";
  ALTER TABLE "projects_unit_types_locales" DROP COLUMN "category";
  ALTER TABLE "projects_payment_plan_locales" DROP COLUMN "when";
  ALTER TABLE "projects" DROP COLUMN "paint";
  ALTER TABLE "projects_locales" DROP COLUMN "logo_id";
  ALTER TABLE "_projects_v_version_unit_types" DROP COLUMN "plot_size";
  ALTER TABLE "_projects_v_version_unit_types" DROP COLUMN "total_units";
  ALTER TABLE "_projects_v_version_unit_types" DROP COLUMN "image_id";
  ALTER TABLE "_projects_v_version_unit_types_locales" DROP COLUMN "category";
  ALTER TABLE "_projects_v_version_payment_plan_locales" DROP COLUMN "when";
  ALTER TABLE "_projects_v" DROP COLUMN "version_paint";
  ALTER TABLE "_projects_v_locales" DROP COLUMN "version_logo_id";
  ALTER TABLE "leads" DROP COLUMN "context_reason";
  DROP TYPE "public"."enum_pages_blocks_project_hero_variant";
  DROP TYPE "public"."enum_pages_blocks_unit_schedule_variant";
  DROP TYPE "public"."enum__pages_v_blocks_project_hero_variant";
  DROP TYPE "public"."enum__pages_v_blocks_unit_schedule_variant";
  DROP TYPE "public"."enum_leads_context_reason";`)
}
