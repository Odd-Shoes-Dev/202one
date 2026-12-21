-- The studio can review competing requests. Only confirmed studio sessions reserve time.
ALTER TYPE booking_type ADD VALUE IF NOT EXISTS 'services';
CREATE SEQUENCE booking_code_seq START WITH 10001;
ALTER TABLE bookings
  ADD COLUMN booking_code text UNIQUE NOT NULL DEFAULT ('202-' || nextval('booking_code_seq')::text),
  ADD COLUMN submission_id uuid UNIQUE,
  ADD COLUMN items jsonb NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE studio_feedback
  ADD COLUMN reply_email text,
  ADD COLUMN sender_name text;
