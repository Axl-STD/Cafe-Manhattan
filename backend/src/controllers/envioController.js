const db = require('../config/db');

// GET /api/envio/calcular?subtotal=123.45  (público, sin auth)
// Busca el rango activo donde cae el subtotal y devuelve su costo.
async function calcular(req, res, next) {
  try {
    const subtotal = Number(req.query.subtotal);
    if (!Number.isFinite(subtotal) || subtotal < 0) {
      return res.status(400).json({ error: 'subtotal inválido' });
    }

    let costo_envio = 0;
    try {
      const { rows } = await db.query(
        `SELECT costo FROM envio_tarifas
         WHERE activo = true
           AND subtotal_desde <= $1
           AND (subtotal_hasta IS NULL OR $1 <= subtotal_hasta)
         ORDER BY subtotal_desde DESC LIMIT 1`,
        [subtotal]
      );
      if (rows && rows.length > 0) {
        costo_envio = Number(rows[0].costo);
      } else {
        costo_envio = subtotal < 25 ? 15 : subtotal < 50 ? 10 : 0;
      }
    } catch {
      costo_envio = subtotal < 25 ? 15 : subtotal < 50 ? 10 : 0;
    }
    res.json({ subtotal, costo_envio, total_con_envio: Number((subtotal + costo_envio).toFixed(2)) });
  } catch (err) { next(err); }
}

// ── Admin: gestión de rangos ────────────────────────────────────────────────
async function listarAdmin(req, res, next) {
  try {
    const { rows } = await db.query('SELECT * FROM envio_tarifas ORDER BY subtotal_desde');
    res.json(rows);
  } catch (err) { next(err); }
}

async function crear(req, res, next) {
  try {
    const { subtotal_desde, subtotal_hasta, costo } = req.body;
    const { rows } = await db.query(
      `INSERT INTO envio_tarifas (subtotal_desde, subtotal_hasta, costo)
       VALUES ($1,$2,$3) RETURNING *`,
      [subtotal_desde, subtotal_hasta ?? null, costo]
    );
    res.status(201).json(rows[0]);
  } catch (err) { next(err); }
}

async function actualizar(req, res, next) {
  try {
    const { subtotal_desde, subtotal_hasta, costo, activo } = req.body;
    const { rows } = await db.query(
      `UPDATE envio_tarifas SET
        subtotal_desde = COALESCE($1, subtotal_desde),
        subtotal_hasta = $2,
        costo = COALESCE($3, costo),
        activo = COALESCE($4, activo)
       WHERE id = $5 RETURNING *`,
      [subtotal_desde, subtotal_hasta, costo, activo, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Rango de envío no encontrado' });
    res.json(rows[0]);
  } catch (err) { next(err); }
}

module.exports = { calcular, listarAdmin, crear, actualizar };