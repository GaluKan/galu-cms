import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`publication\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`target\` text DEFAULT 'zip' NOT NULL,
  	\`site_url\` text,
  	\`base_path\` text,
  	\`github_owner\` text,
  	\`github_repo\` text,
  	\`github_branch\` text DEFAULT 'gh-pages',
  	\`github_token\` text,
  	\`netlify_site_id\` text,
  	\`netlify_token\` text,
  	\`vercel_project\` text,
  	\`vercel_team_id\` text,
  	\`vercel_token\` text,
  	\`server_host\` text,
  	\`server_port\` numeric,
  	\`server_user\` text,
  	\`server_password\` text,
  	\`server_remote_dir\` text DEFAULT '/www',
  	\`server_secure\` integer DEFAULT true,
  	\`status_at\` text,
  	\`status_result\` text,
  	\`status_by\` text,
  	\`status_message\` text,
  	\`status_url\` text,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`publication\`;`)
}
