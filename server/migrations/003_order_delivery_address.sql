-- Where a home delivery goes. Orders placed before this migration have no address.
-- guest_contact now also holds the phone or email a signed-in member leaves for a delivery.
ALTER TABLE orders ADD COLUMN delivery_address TEXT;
