-- How a marketplace order reaches the customer. Existing orders were collected at the farm.
ALTER TABLE orders ADD COLUMN fulfilment TEXT NOT NULL DEFAULT 'Farm collection'
  CHECK (fulfilment IN ('Home delivery', 'Farm collection'));
