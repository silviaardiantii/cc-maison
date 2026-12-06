-- Jalankan seluruh isi file ini di SQL Editor Neon.
CREATE TABLE IF NOT EXISTS products (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  slug VARCHAR(180) UNIQUE NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(60) NOT NULL,
  price INTEGER NOT NULL CHECK (price >= 0),
  image_url TEXT NOT NULL,
  badge VARCHAR(40),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id BIGSERIAL PRIMARY KEY,
  order_code VARCHAR(40) UNIQUE NOT NULL,
  customer_name VARCHAR(100) NOT NULL,
  phone VARCHAR(25) NOT NULL,
  email VARCHAR(150),
  address TEXT NOT NULL,
  note TEXT,
  payment_method VARCHAR(40) NOT NULL,
  total INTEGER NOT NULL CHECK (total >= 0),
  status VARCHAR(40) NOT NULL DEFAULT 'Menunggu Konfirmasi',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id BIGSERIAL PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id BIGINT REFERENCES products(id) ON DELETE SET NULL,
  product_name VARCHAR(160) NOT NULL,
  unit_price INTEGER NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  subtotal INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_orders_code_phone ON orders(order_code, phone);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);

INSERT INTO products (name, slug, description, category, price, image_url, badge, stock, featured)
VALUES
('Rosé Morning', 'rose-morning', 'Rangkaian mawar pink lembut dengan wrapping ivory. Pilihan manis untuk menyampaikan perhatian.', 'Hand Bouquet', 285000, 'https://images.unsplash.com/photo-1494972308805-463bc619d34e?auto=format&fit=crop&w=900&q=85', 'Best Seller', 18, TRUE),
('The Ivory Classic', 'ivory-classic', 'Mawar putih dan baby breath dalam balutan kain natural. Elegan untuk momen istimewa.', 'Hand Bouquet', 325000, 'https://images.unsplash.com/photo-1520763185298-1b434c919102?auto=format&fit=crop&w=900&q=85', 'Elegan', 12, TRUE),
('Sunday Sunshine', 'sunday-sunshine', 'Buket cerah bernuansa kuning dan peach untuk merayakan hari yang menyenangkan.', 'Hand Bouquet', 265000, 'https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?auto=format&fit=crop&w=900&q=85', 'New', 15, TRUE),
('Garden in Bloom', 'garden-in-bloom', 'Campuran bunga musiman bergaya garden yang terasa natural dan romantis.', 'Flower Box', 395000, 'https://images.unsplash.com/photo-1487530811176-3780de880c2d?auto=format&fit=crop&w=900&q=85', NULL, 8, TRUE),
('Little Love Box', 'little-love-box', 'Flower box mungil berisi bunga pilihan untuk hadiah sederhana penuh makna.', 'Flower Box', 220000, 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=85', 'Gift Pick', 20, FALSE),
('Blush Table Arrangement', 'blush-table-arrangement', 'Dekorasi meja bernuansa blush dan cream, cocok untuk mempercantik ruangan.', 'Table Flower', 450000, 'https://images.unsplash.com/photo-1508610048659-a06b669e3321?auto=format&fit=crop&w=900&q=85', NULL, 6, FALSE),
('Daisy Daydream', 'daisy-daydream', 'Buket daisy putih yang ceria dan ringan, cocok untuk sahabat maupun diri sendiri.', 'Hand Bouquet', 195000, 'https://images.unsplash.com/photo-1495231916356-a86217efff12?auto=format&fit=crop&w=900&q=85', 'Under 200K', 24, FALSE),
('Everlasting Note', 'everlasting-note', 'Bunga kering pilihan yang tahan lama, dirangkai dengan sentuhan rustic.', 'Dried Flower', 175000, 'https://images.unsplash.com/photo-1508610048659-a06b669e3321?auto=format&fit=crop&w=900&q=85', NULL, 10, FALSE)
ON CONFLICT (slug) DO NOTHING;