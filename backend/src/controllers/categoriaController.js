const db = require('../config/db');

async function listarPublico(req, res, next) {
  try {
    const { rows } = await db.query('SELECT id, nombre FROM categorias WHERE activo = true ORDER BY id');
    res.json(rows);
  } catch (err) { next(err); }
}

async function listarAdmin(req, res, next) {
  try {
    const { rows } = await db.query('SELECT * FROM categorias ORDER BY id');
    res.json(rows);
  } catch (err) { next(err); }
}

async function crear(req, res, next) {
  try {
    const { nombre } = req.body;
    const { rows } = await db.query(
      'INSERT INTO categorias (nombre) VALUES ($1) RETURNING *', [nombre]
    );
    res.status(201).json(rows[0]);
  } catch (err) { next(err); }
}

async function actualizar(req, res, next) {
  try {
    const { nombre, activo } = req.body;
    const { rows } = await db.query(
      'UPDATE categorias SET nombre = COALESCE($1, nombre), activo = COALESCE($2, activo) WHERE id = $3 RETURNING *',
      [nombre, activo, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Categoría no encontrada' });
    res.json(rows[0]);
  } catch (err) { next(err); }
}

module.exports = { listarPublico, listarAdmin, crear, actualizar };
