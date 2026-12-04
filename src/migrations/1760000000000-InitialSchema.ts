import { MigrationInterface, QueryRunner } from 'typeorm';
export class InitialSchema1760000000000 implements MigrationInterface {
 async up(q:QueryRunner):Promise<void> {
  await q.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto`);
  await q.query(`CREATE TABLE films (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title varchar NOT NULL, duration_minutes integer NOT NULL CHECK(duration_minutes > 0), release_year integer NOT NULL)`);
  await q.query(`CREATE TABLE halls (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name varchar NOT NULL UNIQUE, rows integer NOT NULL CHECK(rows > 0), seats_per_row integer NOT NULL CHECK(seats_per_row > 0))`);
  await q.query(`CREATE TABLE showings (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), film_id uuid NOT NULL REFERENCES films(id) ON DELETE RESTRICT, hall_id uuid NOT NULL REFERENCES halls(id) ON DELETE RESTRICT, starts_at timestamptz NOT NULL, price integer NOT NULL CHECK(price > 0))`);
  await q.query(`CREATE TABLE bookings (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), showing_id uuid NOT NULL REFERENCES showings(id) ON DELETE RESTRICT, total_price integer NOT NULL CHECK(total_price > 0), created_at timestamptz NOT NULL DEFAULT now())`);
  await q.query(`CREATE TABLE booking_seats (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), booking_id uuid NOT NULL REFERENCES bookings(id) ON DELETE CASCADE, showing_id uuid NOT NULL REFERENCES showings(id) ON DELETE RESTRICT, "row" integer NOT NULL CHECK("row" > 0), seat integer NOT NULL CHECK(seat > 0))`);
  await q.query(`CREATE UNIQUE INDEX uq_booking_seat_showing_row_seat ON booking_seats(showing_id,"row",seat)`);
 }
 async down(q:QueryRunner):Promise<void> {
  for(const table of ['booking_seats','bookings','showings','halls','films']) await q.query(`DROP TABLE ${table}`);
  // pgcrypto may be shared with other applications; leave the extension installed.
 }
}
