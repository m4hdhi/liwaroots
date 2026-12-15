-- Where a member's harvest share is delivered, and the phone or email to arrange it.
-- Shares allocated before this migration have neither.
ALTER TABLE harvest_batches ADD COLUMN delivery_address TEXT;
ALTER TABLE harvest_batches ADD COLUMN delivery_contact TEXT;
