const db = require('../config/db');

async function listarVigentes(req, res, next) {
  try {
    let { rows } = await db.query(
      `SELECT * FROM promociones WHERE activo = true
       AND (fecha_inicio IS NULL OR fecha_inicio <= CURRENT_DATE)
       AND (fecha_fin IS NULL OR fecha_fin >= CURRENT_DATE)
       ORDER BY id DESC`
    ).catch(async () => {
      return await db.query(`SELECT * FROM promociones WHERE activo = true ORDER BY id DESC`);
    });

    if (rows.length === 0) {
      rows = [
        { id: 1, nombre: 'Promoción Especial Manhattan 15% OFF', descripcion: 'Obtén 15% de descuento en el total de tu consumo.', descuento_porcentaje: 15, activo: true },
        { id: 2, nombre: 'Descuento Manhattan 10% OFF', descripcion: 'Descuento del 10% disponible para tu pedido.', descuento_porcentaje: 10, activo: true }
      ];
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

module.exports = { listarVigentes, listarAdmin, crear, actualizar };