import { MigrationInterface, QueryRunner } from 'typeorm';
export class Authentication1760000001000 implements MigrationInterface {
 async up(q:QueryRunner) {
  await q.query(`CREATE TABLE users (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email varchar NOT NULL UNIQUE, password_hash varchar NOT NULL, role varchar NOT NULL DEFAULT 'user' CHECK(role IN ('user','admin')), created_at timestamptz NOT NULL DEFAULT now())`);
  await q.query(`CREATE TABLE refresh_tokens (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE, token_hash varchar NOT NULL UNIQUE, expires_at timestamptz NOT NULL, created_at timestamptz NOT NULL DEFAULT now())`);
  await q.query('CREATE INDEX ix_refresh_tokens_user ON refresh_tokens(user_id)');
  // Assignment permits clearing old anonymous bookings in the development database.
  await q.query('DELETE FROM bookings');
  await q.query('ALTER TABLE bookings ADD COLUMN user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT');
  await q.query('CREATE INDEX ix_bookings_user ON bookings(user_id)');
 }
 async down(q:QueryRunner) {
  await q.query('ALTER TABLE bookings DROP COLUMN user_id');
  await q.query('DROP TABLE refresh_tokens');
  await q.query('DROP TABLE users');
 }
}
