import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`g_reviews\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`max\` numeric DEFAULT 3,
  	\`min_rating\` text DEFAULT '1',
  	\`show_summary\` integer DEFAULT true,
  	\`link_label\` text DEFAULT 'Voir tous les avis sur Google',
  	\`style_align\` text,
  	\`style_columns\` numeric,
  	\`style_margin_bottom\` numeric,
  	\`block_name\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`g_reviews_order_idx\` ON \`g_reviews\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`g_reviews_parent_id_idx\` ON \`g_reviews\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`g_reviews_path_idx\` ON \`g_reviews\` (\`_path\`);`)
  await db.run(sql`CREATE TABLE \`_g_reviews_v\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`max\` numeric DEFAULT 3,
  	\`min_rating\` text DEFAULT '1',
  	\`show_summary\` integer DEFAULT true,
  	\`link_label\` text DEFAULT 'Voir tous les avis sur Google',
  	\`style_align\` text,
  	\`style_columns\` numeric,
  	\`style_margin_bottom\` numeric,
  	\`_uuid\` text,
  	\`block_name\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_pages_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_g_reviews_v_order_idx\` ON \`_g_reviews_v\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_g_reviews_v_parent_id_idx\` ON \`_g_reviews_v\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_g_reviews_v_path_idx\` ON \`_g_reviews_v\` (\`_path\`);`)
  await db.run(sql`CREATE TABLE \`google_reviews\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`api_key\` text,
  	\`language\` text DEFAULT 'fr',
  	\`place_name\` text,
  	\`place_id\` text,
  	\`cache_fetched_at\` text,
  	\`cache_data\` text,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_users\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`name\` text,
  	\`role\` text DEFAULT 'editor',
  	\`ui_accent_color\` text,
  	\`ui_theme\` text DEFAULT 'auto',
  	\`ui_language\` text DEFAULT 'fr',
  	\`ui_text_size\` text DEFAULT 'normal',
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`email\` text NOT NULL,
  	\`reset_password_token\` text,
  	\`reset_password_expiration\` text,
  	\`salt\` text,
  	\`hash\` text,
  	\`reset_password_requested_at\` text,
  	\`login_attempts\` numeric DEFAULT 0,
  	\`lock_until\` text
  );
  `)
  await db.run(sql`INSERT INTO \`__new_users\`("id", "name", "role", "ui_accent_color", "ui_theme", "ui_language", "ui_text_size", "updated_at", "created_at", "email", "reset_password_token", "reset_password_expiration", "salt", "hash", "reset_password_requested_at", "login_attempts", "lock_until") SELECT "id", "name", "role", "ui_accent_color", "ui_theme", "ui_language", "ui_text_size", "updated_at", "created_at", "email", "reset_password_token", "reset_password_expiration", "salt", "hash", "reset_password_requested_at", "login_attempts", "lock_until" FROM \`users\`;`)
  await db.run(sql`DROP TABLE \`users\`;`)
  await db.run(sql`ALTER TABLE \`__new_users\` RENAME TO \`users\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`users_updated_at_idx\` ON \`users\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`users_created_at_idx\` ON \`users\` (\`created_at\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`users_email_idx\` ON \`users\` (\`email\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`g_reviews\`;`)
  await db.run(sql`DROP TABLE \`_g_reviews_v\`;`)
  await db.run(sql`DROP TABLE \`google_reviews\`;`)
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_users\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`name\` text,
  	\`role\` text DEFAULT 'editor' NOT NULL,
  	\`ui_accent_color\` text,
  	\`ui_theme\` text DEFAULT 'auto',
  	\`ui_language\` text DEFAULT 'fr',
  	\`ui_text_size\` text DEFAULT 'normal',
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`email\` text NOT NULL,
  	\`reset_password_token\` text,
  	\`reset_password_expiration\` text,
  	\`salt\` text,
  	\`hash\` text,
  	\`reset_password_requested_at\` text,
  	\`login_attempts\` numeric DEFAULT 0,
  	\`lock_until\` text
  );
  `)
  await db.run(sql`INSERT INTO \`__new_users\`("id", "name", "role", "ui_accent_color", "ui_theme", "ui_language", "ui_text_size", "updated_at", "created_at", "email", "reset_password_token", "reset_password_expiration", "salt", "hash", "reset_password_requested_at", "login_attempts", "lock_until") SELECT "id", "name", "role", "ui_accent_color", "ui_theme", "ui_language", "ui_text_size", "updated_at", "created_at", "email", "reset_password_token", "reset_password_expiration", "salt", "hash", "reset_password_requested_at", "login_attempts", "lock_until" FROM \`users\`;`)
  await db.run(sql`DROP TABLE \`users\`;`)
  await db.run(sql`ALTER TABLE \`__new_users\` RENAME TO \`users\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`users_updated_at_idx\` ON \`users\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`users_created_at_idx\` ON \`users\` (\`created_at\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`users_email_idx\` ON \`users\` (\`email\`);`)
}
