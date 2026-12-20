ALTER TABLE products ADD COLUMN IF NOT EXISTS request_min_quantity INTEGER;
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'products'::regclass AND conname = 'products_request_min_quantity_check') THEN
    ALTER TABLE products ADD CONSTRAINT products_request_min_quantity_check CHECK (request_min_quantity BETWEEN 1 AND 99);
  END IF;
END $$;
UPDATE products SET request_min_quantity = 3 WHERE name = 'Nampan Suguhan isi 25 kue mini' AND request_min_quantity IS NULL;
