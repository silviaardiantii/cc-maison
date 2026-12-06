import { getSql, json, methodNotAllowed } from "./_db.js";

const clean = (value, max = 180) => String(value ?? "").trim().slice(0, max);
const validPhone = (value) => /^[0-9+()\-\s]{8,20}$/.test(value);

export default async function handler(req, res) {
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);
  try {
    const body = req.body || {};
    const customerName = clean(body.customerName, 100);
    const phone = clean(body.phone, 25);
    const email = clean(body.email, 150).toLowerCase();
    const address = clean(body.address, 500);
    const note = clean(body.note, 500);
    const paymentMethod = clean(body.paymentMethod, 40);
    const items = Array.isArray(body.items) ? body.items : [];

    if (!customerName || !validPhone(phone) || !address || items.length === 0) {
      return json(res, 400, { error: "Lengkapi nama, nomor WhatsApp yang valid, alamat, dan keranjang." });
    }
    if (!["Transfer Bank", "QRIS (konfirmasi manual)", "Bayar di Tempat"].includes(paymentMethod)) {
      return json(res, 400, { error: "Metode pembayaran tidak valid." });
    }
    if (items.length > 30) return json(res, 400, { error: "Maksimal 30 jenis produk per pesanan." });

    const sql = getSql();
    const ids = [...new Set(items.map(x => Number(x.productId)).filter(x => Number.isInteger(x) && x > 0))];
    if (!ids.length) return json(res, 400, { error: "Produk dalam keranjang tidak valid." });

    const products = await sql`
      SELECT id, name, price, stock FROM products
      WHERE is_active = TRUE AND id = ANY(${ids})
    `;
    const byId = new Map(products.map(p => [Number(p.id), p]));
    const normalized = [];
    for (const item of items) {
      const id = Number(item.productId);
      const qty = Number(item.quantity);
      const product = byId.get(id);
      if (!product || !Number.isInteger(qty) || qty < 1 || qty > 20) {
        return json(res, 400, { error: "Ada produk atau jumlah yang tidak valid." });
      }
      if (Number(product.stock) < qty) {
        return json(res, 409, { error: `Stok ${product.name} tidak mencukupi.` });
      }
      normalized.push({ product, qty });
    }

    const total = normalized.reduce((sum, x) => sum + Number(x.product.price) * x.qty, 0);
    const orderCode = "MF-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();

    const created = await sql`
      INSERT INTO orders (order_code, customer_name, phone, email, address, note, payment_method, total, status)
      VALUES (${orderCode}, ${customerName}, ${phone}, ${email || null}, ${address}, ${note || null}, ${paymentMethod}, ${total}, 'Menunggu Konfirmasi')
      RETURNING id, order_code, total, status, created_at
    `;
    const order = created[0];

    for (const item of normalized) {
      await sql`
        INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, subtotal)
        VALUES (${order.id}, ${item.product.id}, ${item.product.name}, ${item.product.price}, ${item.qty}, ${Number(item.product.price) * item.qty})
      `;
      await sql`
        UPDATE products SET stock = stock - ${item.qty}, updated_at = NOW()
        WHERE id = ${item.product.id}
      `;
    }
    return json(res, 201, { message: "Pesanan berhasil dibuat.", order });
  } catch (error) {
    console.error("POST /api/orders:", error);
    return json(res, 500, { error: "Pesanan belum dapat diproses. Silakan coba lagi." });
  }
}