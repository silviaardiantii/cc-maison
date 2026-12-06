import { getSql, json, methodNotAllowed } from "./_db.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);
  const code = String(req.query.code || "").trim().slice(0, 40);
  const phone = String(req.query.phone || "").replace(/\s/g, "").slice(0, 25);
  if (!code || !phone) return json(res, 400, { error: "Masukkan kode pesanan dan nomor WhatsApp." });
  try {
    const sql = getSql();
    const rows = await sql`
      SELECT order_code, customer_name, total, status, created_at
      FROM orders
      WHERE order_code = ${code} AND regexp_replace(phone, '\\s', '', 'g') = ${phone}
      LIMIT 1
    `;
    if (!rows.length) return json(res, 404, { error: "Pesanan tidak ditemukan. Periksa kembali kode dan nomor WhatsApp." });
    return json(res, 200, { order: rows[0] });
  } catch (error) {
    console.error("GET /api/track:", error);
    return json(res, 500, { error: "Status pesanan belum dapat diperiksa." });
  }
}