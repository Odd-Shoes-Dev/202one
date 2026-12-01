ALTER TABLE studio_checkout_payments
  ADD COLUMN IF NOT EXISTS whatsapp_number TEXT CHECK (whatsapp_number ~ '^\+[1-9][0-9]{7,14}$'),
  ADD COLUMN IF NOT EXISTS whatsapp_opted_in_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS whatsapp_state TEXT CHECK (whatsapp_state IN ('pending', 'sending', 'accepted', 'failed', 'unknown')),
  ADD COLUMN IF NOT EXISTS whatsapp_attempted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS whatsapp_message_id TEXT,
  ADD COLUMN IF NOT EXISTS whatsapp_error_code INTEGER;
