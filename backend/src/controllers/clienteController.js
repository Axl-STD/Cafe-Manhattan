const db = require('../config/db');

async function perfil(req, res, next) {
  try {
    const { rows } = await db.query(
      'SELECT id, nombre, email, telefono, puntos, created_at FROM usuarios WHERE id = $1',
      [req.user.id]
    );
    const direcciones = await db.query(
      'SELECT id, direccion, es_principal FROM direcciones WHERE usuario_id = $1 ORDER BY es_principal DESC',
      [req.user.id]
    );
    res.json({ ...rows[0], direcciones: direcciones.rows });
  } catch (err) { next(err); }
}

async function agregarDireccion(req, res, next) {
  try {
    const { direccion, es_principal } = req.body;
    if (es_principal) {
      await db.query('UPDATE direcciones SET es_principal = false WHERE usuario_id = $1', [req.user.id]);
    }
    const { rows } = await db.query(
      'INSERT INTO direcciones (usuario_id, direccion, es_principal) VALUES ($1,$2,$3) RETURNING *',
      [req.user.id, direccion, !!es_principal]
    );
    res.status(201).json(rows[0]);
  } catch (err) { next(err); }
}

async function puntos(req, res, next) {
  try {
    const { rows } = await db.query('SELECT puntos FROM usuarios WHERE id = $1', [req.user.id]);
    res.json({ puntos: rows[0]?.puntos || 0 });
  } catch (err) { next(err); }
}

async function actualizarPerfil(req, res, next) {
  try {
    const { telefono } = req.body;
    const { rows } = await db.query(
      'UPDATE usuarios SET telefono = COALESCE($1, telefono) WHERE id = $2 RETURNING id, nombre, email, telefono, puntos',
      [telefono, req.user.id]
    );
    res.json(rows[0]);
  } catch (err) { next(err); }
}

module.exports = { perfil, agregarDireccion, puntos, actualizarPerfil };
