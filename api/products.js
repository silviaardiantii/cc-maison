import { getSql, json, methodNotAllowed } from "./_db.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);
  try {
    const sql = getSql();
    const products = await sql`
      SELECT id, name, slug, description, category, price, image_url, badge, stock, featured
      FROM products
      WHERE is_active = TRUE
      ORDER BY featured DESC, id ASC
    `;
    return json(res, 200, { products });
  } catch (error) {
    console.error("GET /api/products:", error);
    return json(res, 500, { error: "Produk gagal dimuat. Pastikan database sudah dibuat dan diisi." });
  }
}