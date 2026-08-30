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

// PUT /api/cliente/direcciones/:id — Tarea 2C.2
async function actualizarDireccion(req, res, next) {
  try {
    const { direccion, es_principal } = req.body;

    // Verifica que la dirección le pertenezca al usuario autenticado
    const { rows: existe } = await db.query(
      'SELECT id FROM direcciones WHERE id = $1 AND usuario_id = $2', [req.params.id, req.user.id]
    );
    if (!existe[0]) return res.status(404).json({ error: 'Dirección no encontrada' });

    if (es_principal) {
      await db.query('UPDATE direcciones SET es_principal = false WHERE usuario_id = $1', [req.user.id]);
    }
    const { rows } = await db.query(
      `UPDATE direcciones SET direccion = COALESCE($1, direccion), es_principal = COALESCE($2, es_principal)
       WHERE id = $3 RETURNING *`,
      [direccion, es_principal, req.params.id]
    );
    res.json(rows[0]);
  } catch (err) { next(err); }
}

// DELETE /api/cliente/direcciones/:id — Tarea 2C.2
async function eliminarDireccion(req, res, next) {
  try {
    const { rowCount } = await db.query(
      'DELETE FROM direcciones WHERE id = $1 AND usuario_id = $2', [req.params.id, req.user.id]
    );
    if (rowCount === 0) return res.status(404).json({ error: 'Dirección no encontrada' });
    res.json({ mensaje: 'Dirección eliminada' });
  } catch (err) { next(err); }
}

async function puntos(req, res, next) {
  try {
    const { rows } = await db.query('SELECT puntos FROM usuarios WHERE id = $1', [req.user.id]);
    res.json({ puntos: rows[0]?.puntos || 0 });
  } catch (err) { next(err); }
}

// PATCH /api/cliente/perfil — Tarea 2C.1: editar correo y/o teléfono.
async function actualizarPerfil(req, res, next) {
  try {
    const { email, telefono } = req.body;
    if (!email && !telefono) {
      return res.status(400).json({ error: 'Nada que actualizar' });
    }

    if (email) {
      const existe = await db.query(
        'SELECT id FROM usuarios WHERE email = $1 AND id != $2', [email, req.user.id]
      );
      if (existe.rows.length > 0) return res.status(409).json({ error: 'Ese correo ya está en uso' });
    }

    const { rows } = await db.query(
      `UPDATE usuarios SET email = COALESCE($1, email), telefono = COALESCE($2, telefono)
       WHERE id = $3 RETURNING id, nombre, email, telefono, puntos, activo`,
      [email, telefono, req.user.id]
    );
    res.json(rows[0]);
  } catch (err) { next(err); }
}

module.exports = { perfil, agregarDireccion, actualizarDireccion, eliminarDireccion, puntos, actualizarPerfil };