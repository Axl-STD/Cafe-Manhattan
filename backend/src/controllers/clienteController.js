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
    const { nombre, telefono } = req.body;
    const updates = [];
    const values = [];
    let idx = 1;

    if (nombre !== undefined && nombre.trim() !== '') {
      updates.push(`nombre = $${idx++}`);
      values.push(nombre.trim());
    }
    if (telefono !== undefined) {
      updates.push(`telefono = $${idx++}`);
      values.push(telefono ? telefono.trim() : null);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: "No hay campos para actualizar" });
    }

    values.push(req.user.id);
    const query = `UPDATE usuarios SET ${updates.join(', ')} WHERE id = $${idx} RETURNING id, nombre, email, telefono, puntos`;
    const { rows } = await db.query(query, values);
    res.json(rows[0]);
  } catch (err) { next(err); }
}

module.exports = { perfil, agregarDireccion, puntos, actualizarPerfil };