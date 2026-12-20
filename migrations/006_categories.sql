BEGIN;

CREATE TABLE IF NOT EXISTS categories (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL UNIQUE CHECK (length(trim(name)) BETWEEN 1 AND 60),
  position INTEGER NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX IF NOT EXISTS categories_name_lower_unique ON categories (lower(name));

INSERT INTO categories (name, position) VALUES
  ('Cake', 0),
  ('Nampan suguhan', 1),
  ('Paket bening', 2),
  ('Paket snacbox coklat', 3),
  ('Kotak', 4),
  ('Nampan Los', 5),
  ('Jajan pasar', 6),
  ('Polo pendem', 7)
ON CONFLICT (name) DO NOTHING;

ALTER TABLE products DROP CONSTRAINT IF EXISTS products_kind_check;
UPDATE products SET kind = 'Nampan suguhan' WHERE name = 'Nampan Suguhan isi 25 kue mini' AND kind = 'Manis';
UPDATE products SET kind = 'Jajan pasar' WHERE kind IN ('Manis', 'Gurih');
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'products'::regclass AND conname = 'products_kind_category_fk') THEN
    ALTER TABLE products ADD CONSTRAINT products_kind_category_fk FOREIGN KEY (kind) REFERENCES categories(name) ON UPDATE CASCADE ON DELETE RESTRICT;
  END IF;
END $$;

COMMIT;
