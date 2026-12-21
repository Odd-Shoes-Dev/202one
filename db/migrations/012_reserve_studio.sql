-- Enforce this in Postgres so simultaneous approvals cannot reserve the same room.
ALTER TABLE bookings ADD CONSTRAINT studio_time_available
  EXCLUDE USING gist (tstzrange(starts_at, ends_at, '[)') WITH &&)
  WHERE (status IN ('confirmed', 'blocked') AND type <> 'services');
