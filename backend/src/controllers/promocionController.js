const db = require('../config/db');

async function listarVigentes(req, res, next) {
  try {
    let rows;
    try {
      const result = await db.query(
        `SELECT * FROM promociones WHERE activo = true
         AND (fecha_inicio IS NULL OR fecha_inicio <= CURRENT_DATE)
         AND (fecha_fin IS NULL OR fecha_fin >= CURRENT_DATE)
         ORDER BY id DESC`
      );
      rows = result.rows;
    } catch {
      const fallbackResult = await db.query(`SELECT * FROM promociones WHERE activo = true ORDER BY id DESC`);
      rows = fallbackResult.rows;
    }

    if (!req.user) {
      return res.json(rows.map((p) => ({ ...p, is_applied: false })));
    }
    const { rows: usos } = await db.query(
      'SELECT promocion_id FROM uso_promociones WHERE usuario_id = $1',
      [req.user.id]
    );
    const usadas = new Set(usos.map((u) => u.promocion_id));
    res.json(rows.map((p) => ({ ...p, is_applied: usadas.has(p.id) })));
  } catch (err) { next(err); }
}

async function listarAdmin(req, res, next) {
  try {
    const { rows } = await db.query('SELECT * FROM promociones ORDER BY id DESC');
    res.json(rows);
  } catch (err) { next(err); }
}

async function crear(req, res, next) {
  try {
    const { nombre, descripcion, descuento_porcentaje, fecha_inicio, fecha_fin } = req.body;
    const { rows } = await db.query(
      `INSERT INTO promociones (nombre, descripcion, descuento_porcentaje, fecha_inicio, fecha_fin)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [nombre, descripcion, descuento_porcentaje, fecha_inicio, fecha_fin]
    );
    res.status(201).json(rows[0]);
  } catch (err) { next(err); }
}

async function actualizar(req, res, next) {
  try {
    const { nombre, descripcion, descuento_porcentaje, fecha_inicio, fecha_fin, activo } = req.body;
    const { rows } = await db.query(
      `UPDATE promociones SET nombre=COALESCE($1,nombre), descripcion=COALESCE($2,descripcion),
       descuento_porcentaje=COALESCE($3,descuento_porcentaje), fecha_inicio=COALESCE($4,fecha_inicio),
       fecha_fin=COALESCE($5,fecha_fin), activo=COALESCE($6,activo) WHERE id=$7 RETURNING *`,
      [nombre, descripcion, descuento_porcentaje, fecha_inicio, fecha_fin, activo, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Promoción no encontrada' });
    res.json(rows[0]);
  } catch (err) { next(err); }
}

async function validarUso(req, res, next) {
  try {
    const promoId = req.params.id;
    if (!req.user) {
      return res.json({ valido: true });
    }
    const { rows: usos } = await db.query(
      'SELECT id FROM uso_promociones WHERE usuario_id = $1 AND promocion_id = $2',
      [req.user.id, promoId]
    );
    if (usos.length > 0) {
      return res.status(400).json({ error: 'Lo sentimos, ya utilizaste este cupón' });
    }
    res.json({ valido: true });
  } catch (err) { next(err); }
}

module.exports = { listarVigentes, listarAdmin, crear, actualizar, validarUso };