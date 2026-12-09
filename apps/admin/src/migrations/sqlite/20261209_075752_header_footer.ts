import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`hdr_sub\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`label\` text NOT NULL,
  	\`link\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`hdr_menu\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`hdr_sub_order_idx\` ON \`hdr_sub\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`hdr_sub_parent_id_idx\` ON \`hdr_sub\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`hdr_menu\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`label\` text NOT NULL,
  	\`link\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`header\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`hdr_menu_order_idx\` ON \`hdr_menu\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`hdr_menu_parent_id_idx\` ON \`hdr_menu\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`header\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`cta_label\` text,
  	\`cta_link\` text,
  	\`top_bar_enabled\` integer,
  	\`top_bar_text\` text,
  	\`top_bar_show_phone\` integer DEFAULT true,
  	\`top_bar_show_email\` integer,
  	\`style_layout\` text,
  	\`style_sticky\` integer,
  	\`style_logo_height\` numeric,
  	\`style_background\` text,
  	\`style_text_color\` text,
  	\`style_top_bar_background\` text,
  	\`style_top_bar_text\` text,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
  await db.run(sql`CREATE TABLE \`ftr_links\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`label\` text NOT NULL,
  	\`link\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`ftr_cols\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`ftr_links_order_idx\` ON \`ftr_links\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`ftr_links_parent_id_idx\` ON \`ftr_links\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`ftr_cols\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`title\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`footer\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`ftr_cols_order_idx\` ON \`ftr_cols\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`ftr_cols_parent_id_idx\` ON \`ftr_cols\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`ftr_legal\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`label\` text NOT NULL,
  	\`link\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`footer\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`ftr_legal_order_idx\` ON \`ftr_legal\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`ftr_legal_parent_id_idx\` ON \`ftr_legal\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`footer\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`about\` text,
  	\`show_contact\` integer DEFAULT true,
  	\`show_socials\` integer DEFAULT true,
  	\`copyright\` text,
  	\`style_background\` text,
  	\`style_text_color\` text,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`hdr_sub\`;`)
  await db.run(sql`DROP TABLE \`hdr_menu\`;`)
  await db.run(sql`DROP TABLE \`header\`;`)
  await db.run(sql`DROP TABLE \`ftr_links\`;`)
  await db.run(sql`DROP TABLE \`ftr_cols\`;`)
  await db.run(sql`DROP TABLE \`ftr_legal\`;`)
  await db.run(sql`DROP TABLE \`footer\`;`)
}
