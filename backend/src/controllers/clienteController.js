const bcrypt = require('bcryptjs');
const db = require('../config/db');

async function perfil(req, res, next) {
  try {
    const { rows } = await db.query(
      'SELECT id, nombre, email, telefono, puntos, created_at FROM usuarios WHERE id = $1',
      [req.user.id]
    );
    // Filtrar por activo IS NOT FALSE para borrado lógico (con fallback si la columna no existe)
    let direcciones;
    try {
      const resDirs = await db.query(
        'SELECT id, direccion, es_principal FROM direcciones WHERE usuario_id = $1 AND (activo IS NOT FALSE) ORDER BY es_principal DESC, id DESC',
        [req.user.id]
      );
      direcciones = resDirs.rows;
    } catch {
      const resDirs = await db.query(
        'SELECT id, direccion, es_principal FROM direcciones WHERE usuario_id = $1 ORDER BY es_principal DESC, id DESC',
        [req.user.id]
      );
      direcciones = resDirs.rows;
    }
    res.json({ ...rows[0], direcciones });
  } catch (err) { next(err); }
}

async function agregarDireccion(req, res, next) {
  try {
    const { direccion, es_principal } = req.body;
    if (es_principal) {
      await db.query('UPDATE direcciones SET es_principal = false WHERE usuario_id = $1', [req.user.id]);
    }
    let rows;
    try {
      const resIns = await db.query(
        'INSERT INTO direcciones (usuario_id, direccion, es_principal, activo) VALUES ($1,$2,$3, true) RETURNING *',
        [req.user.id, direccion, !!es_principal]
      );
      rows = resIns.rows;
    } catch {
      const resIns = await db.query(
        'INSERT INTO direcciones (usuario_id, direccion, es_principal) VALUES ($1,$2,$3) RETURNING *',
        [req.user.id, direccion, !!es_principal]
      );
      rows = resIns.rows;
    }
    res.status(201).json(rows[0]);
  } catch (err) { next(err); }
}

// PUT /api/cliente/direcciones/:id o /addresses/:id — Tarea 2C.2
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

// DELETE /api/cliente/direcciones/:id o /addresses/:id — Soft Delete (desactivar)
async function eliminarDireccion(req, res, next) {
  try {
    // Intentar borrado lógico (soft delete) cambiando activo = false para no romper pedidos antiguos
    let resQuery = await db.query(
      'UPDATE direcciones SET activo = false WHERE id = $1 AND usuario_id = $2', [req.params.id, req.user.id]
    ).catch(() => null);

    if (!resQuery || resQuery.rowCount === 0) {
      // Fallback a DELETE directo si la columna activo no estuviera en la tabla
      const del = await db.query(
        'DELETE FROM direcciones WHERE id = $1 AND usuario_id = $2', [req.params.id, req.user.id]
      );
      if (del.rowCount === 0) return res.status(404).json({ error: 'Dirección no encontrada' });
    }

    res.json({ mensaje: 'Dirección eliminada correctamente' });
  } catch (err) { next(err); }
}

async function puntos(req, res, next) {
  try {
    const { rows } = await db.query('SELECT puntos FROM usuarios WHERE id = $1', [req.user.id]);
    res.json({ puntos: rows[0]?.puntos || 0 });
  } catch (err) { next(err); }
}

// PATCH/PUT /api/cliente/perfil — Editar nombre, correo y/o teléfono
async function actualizarPerfil(req, res, next) {
  try {
    const { email, telefono, nombre } = req.body;
    if (!email && !telefono && !nombre) {
      return res.status(400).json({ error: 'Nada que actualizar' });
    }

    if (email) {
      const existe = await db.query(
        'SELECT id FROM usuarios WHERE email = $1 AND id != $2', [email, req.user.id]
      );
      if (existe.rows.length > 0) return res.status(409).json({ error: 'Ese correo ya está en uso' });
    }

    const { rows } = await db.query(
      `UPDATE usuarios SET 
         email = COALESCE($1, email), 
         telefono = COALESCE($2, telefono),
         nombre = COALESCE($3, nombre)
       WHERE id = $4 RETURNING id, nombre, email, telefono, puntos, activo`,
      [email || null, telefono || null, nombre || null, req.user.id]
    );
    res.json(rows[0]);
  } catch (err) { next(err); }
}

// PATCH/PUT /api/cliente/perfil/password — Cambiar contraseña
async function cambiarPassword(req, res, next) {
  try {
    const { passwordActual, nuevaPassword } = req.body;
    if (!passwordActual || !nuevaPassword) {
      return res.status(400).json({ error: 'Debes ingresar tu contraseña actual y la nueva' });
    }

    if (nuevaPassword.length < 6) {
      return res.status(400).json({ error: 'La nueva contraseña debe tener al menos 6 caracteres' });
    }

    const { rows } = await db.query('SELECT password_hash FROM usuarios WHERE id = $1', [req.user.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Usuario no encontrado' });

    const coincide = await bcrypt.compare(passwordActual, rows[0].password_hash);
    if (!coincide) {
      return res.status(400).json({ error: 'La contraseña actual es incorrecta' });
    }

    const nuevoHash = await bcrypt.hash(nuevaPassword, 10);
    await db.query('UPDATE usuarios SET password_hash = $1 WHERE id = $2', [nuevoHash, req.user.id]);

    res.json({ mensaje: 'Contraseña actualizada correctamente' });
  } catch (err) { next(err); }
}

module.exports = { perfil, agregarDireccion, actualizarDireccion, eliminarDireccion, puntos, actualizarPerfil, cambiarPassword };
