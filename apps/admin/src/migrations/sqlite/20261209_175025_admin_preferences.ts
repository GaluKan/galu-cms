import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`users\` ADD \`ui_accent_color\` text;`)
  await db.run(sql`ALTER TABLE \`users\` ADD \`ui_theme\` text DEFAULT 'auto';`)
  await db.run(sql`ALTER TABLE \`users\` ADD \`ui_language\` text DEFAULT 'fr';`)
  await db.run(sql`ALTER TABLE \`users\` ADD \`ui_text_size\` text DEFAULT 'normal';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`users\` DROP COLUMN \`ui_accent_color\`;`)
  await db.run(sql`ALTER TABLE \`users\` DROP COLUMN \`ui_theme\`;`)
  await db.run(sql`ALTER TABLE \`users\` DROP COLUMN \`ui_language\`;`)
  await db.run(sql`ALTER TABLE \`users\` DROP COLUMN \`ui_text_size\`;`)
}
