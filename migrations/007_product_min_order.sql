ALTER TABLE products ADD COLUMN IF NOT EXISTS min_order_quantity INTEGER NOT NULL DEFAULT 1;
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'products'::regclass AND conname = 'products_min_order_quantity_check') THEN
    ALTER TABLE products ADD CONSTRAINT products_min_order_quantity_check CHECK (min_order_quantity BETWEEN 1 AND 99);
  END IF;
END $$;
UPDATE products SET min_order_quantity = 3 WHERE name = 'Nampan Suguhan isi 25 kue mini' AND min_order_quantity = 1;
