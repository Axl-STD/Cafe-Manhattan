const db = require('../config/db');

async function listarPublico(req, res, next) {
  try {
    const { rows } = await db.query('SELECT * FROM recompensas WHERE activo = true ORDER BY puntos_requeridos');
    res.json(rows);
  } catch (err) { next(err); }
}

async function listarAdmin(req, res, next) {
  try {
    const { rows } = await db.query('SELECT * FROM recompensas ORDER BY id DESC');
    res.json(rows);
  } catch (err) { next(err); }
}

async function crear(req, res, next) {
  try {
    const { nombre, descripcion, puntos_requeridos } = req.body;
    const { rows } = await db.query(
      'INSERT INTO recompensas (nombre, descripcion, puntos_requeridos) VALUES ($1,$2,$3) RETURNING *',
      [nombre, descripcion, puntos_requeridos]
    );
    res.status(201).json(rows[0]);
  } catch (err) { next(err); }
}

async function actualizar(req, res, next) {
  try {
    const { nombre, descripcion, puntos_requeridos, activo } = req.body;
    const { rows } = await db.query(
      `UPDATE recompensas SET nombre = COALESCE($1,nombre), descripcion = COALESCE($2,descripcion),
       puntos_requeridos = COALESCE($3,puntos_requeridos), activo = COALESCE($4,activo)
       WHERE id = $5 RETURNING *`,
      [nombre, descripcion, puntos_requeridos, activo, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Recompensa no encontrada' });
    res.json(rows[0]);
  } catch (err) { next(err); }
}

async function eliminar(req, res, next) {
  try {
    await db.query('DELETE FROM recompensas WHERE id = $1', [req.params.id]);
    res.json({ mensaje: 'Recompensa eliminada' });
  } catch (err) { next(err); }
}

module.exports = { listarPublico, listarAdmin, crear, actualizar, eliminar };
