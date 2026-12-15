
-- AJ Sports Zone inventory tables

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Lifestyle',
  description TEXT,
  price_paise INTEGER NOT NULL CHECK(price_paise >= 0),
  image_url TEXT,
  active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS product_sizes (
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  uk_size INTEGER NOT NULL CHECK(uk_size BETWEEN 6 AND 12),
  stock INTEGER NOT NULL DEFAULT 0 CHECK(stock >= 0),
  PRIMARY KEY(product_id, uk_size)
);

CREATE TABLE IF NOT EXISTS stock_movements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id),
  uk_size INTEGER NOT NULL CHECK(uk_size BETWEEN 6 AND 12),
  change_qty INTEGER NOT NULL CHECK(change_qty <> 0),
  reason TEXT NOT NULL,
  reference TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_products_active
ON products(active);

CREATE INDEX IF NOT EXISTS idx_stock_movements_product
ON stock_movements(product_id, created_at);
