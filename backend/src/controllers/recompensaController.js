const db = require('../config/db');

// GET /api/recompensas  — público: recompensas activas con info de disponibilidad
async function listarPublico(req, res, next) {
  try {
    const { rows } = await db.query(`
      SELECT
        r.id              AS recompensa_id,
        r.puntos_requeridos,
        r.limite_diario,
        r.limite_diario_cliente,
        r.limite_mensual_cliente,
        p.id              AS producto_id,
        p.nombre          AS nombre_producto,
        p.descripcion,
        p.imagen_url,
        p.precio,
        p.stock,
        (SELECT COUNT(*) FROM canje_recompensas cr
           WHERE cr.recompensa_id = r.id
             AND cr.created_at::date = CURRENT_DATE) AS canjes_hoy
      FROM recompensas r
      JOIN productos p ON p.id = r.producto_id
      WHERE r.es_activo = true AND p.disponible = true
      ORDER BY r.puntos_requeridos
    `);

    const data = rows.map((r) => ({
      ...r,
      // agotada si el producto no tiene stock O si el cupo diario ya se llenó
      agotada: Number(r.stock) <= 0
        || (r.limite_diario !== null && Number(r.canjes_hoy) >= r.limite_diario),
    }));

    res.json(data);
  } catch (err) { next(err); }
}

// GET /api/admin/recompensas  — admin: todas (activas e inactivas)
async function listarAdmin(req, res, next) {
  try {
    const { rows } = await db.query(`
      SELECT r.*,
             p.nombre AS nombre_producto,
             p.precio AS precio_producto,
             p.stock  AS stock_producto,
             p.imagen_url
      FROM recompensas r
      JOIN productos p ON p.id = r.producto_id
      ORDER BY r.id DESC
    `);
    res.json(rows);
  } catch (err) { next(err); }
}

// POST /api/admin/recompensas
async function crear(req, res, next) {
  try {
    const {
      producto_id, puntos_requeridos,
      limite_diario, limite_diario_cliente, limite_mensual_cliente,
    } = req.body;

    if (!producto_id || !puntos_requeridos) {
      return res.status(400).json({ error: 'producto_id y puntos_requeridos son obligatorios' });
    }

    // Verificar que el producto exista y esté disponible
    const { rows: p } = await db.query(
      'SELECT id FROM productos WHERE id = $1 AND disponible = true',
      [producto_id]
    );
    if (!p[0]) return res.status(400).json({ error: 'Producto no encontrado o no disponible' });

    // Verificar que no exista ya una recompensa activa para este producto
    const { rows: existe } = await db.query(
      'SELECT id FROM recompensas WHERE producto_id = $1 AND es_activo = true',
      [producto_id]
    );
    if (existe[0]) {
      return res.status(409).json({ error: 'Ya existe una recompensa activa para ese producto' });
    }

    const { rows } = await db.query(
      `INSERT INTO recompensas
         (producto_id, puntos_requeridos, limite_diario, limite_diario_cliente, limite_mensual_cliente)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [producto_id, puntos_requeridos,
       limite_diario ?? null, limite_diario_cliente ?? null, limite_mensual_cliente ?? null]
    );
    res.status(201).json(rows[0]);
  } catch (err) { next(err); }
}

// PUT /api/admin/recompensas/:id
// Permite modificar puntos, límites y estado. NUNCA toca el precio del producto.
async function actualizar(req, res, next) {
  try {
    const {
      puntos_requeridos, es_activo,
      limite_diario, limite_diario_cliente, limite_mensual_cliente,
    } = req.body;

    const { rows } = await db.query(
      `UPDATE recompensas SET
        puntos_requeridos      = COALESCE($1, puntos_requeridos),
        es_activo              = COALESCE($2, es_activo),
        limite_diario          = COALESCE($3, limite_diario),
        limite_diario_cliente  = COALESCE($4, limite_diario_cliente),
        limite_mensual_cliente = COALESCE($5, limite_mensual_cliente),
        updated_at             = now()
       WHERE id = $6
       RETURNING *`,
      [puntos_requeridos, es_activo,
       limite_diario, limite_diario_cliente, limite_mensual_cliente,
       req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Recompensa no encontrada' });
    res.json(rows[0]);
  } catch (err) { next(err); }
}

// DELETE /api/admin/recompensas/:id → soft delete (is_active = false)
// Se conserva el historial de canjes anteriores intacto.
async function eliminar(req, res, next) {
  try {
    const { rows } = await db.query(
      'UPDATE recompensas SET es_activo = false, updated_at = now() WHERE id = $1 RETURNING id',
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Recompensa no encontrada' });
    res.json({ mensaje: 'Recompensa desactivada' });
  } catch (err) { next(err); }
}

module.exports = { listarPublico, listarAdmin, crear, actualizar, eliminar };