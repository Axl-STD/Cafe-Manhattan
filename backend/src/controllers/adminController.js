const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { PERMISOS } = require('./authController');

// ── Dashboard ─────────────────────────────────────────────────────────────────
async function dashboard(req, res, next) {
  try {
    const [pendientes, preparacion, entregados, clientes, disponibles] = await Promise.all([
      db.query("SELECT COUNT(*) FROM pedidos WHERE estado = 'Pendiente'"),
      db.query("SELECT COUNT(*) FROM pedidos WHERE estado = 'En preparación'"),
      db.query("SELECT COUNT(*) FROM pedidos WHERE estado = 'Entregado'"),
      db.query("SELECT COUNT(*) FROM usuarios WHERE rol = 'cliente'"),
      db.query("SELECT COUNT(*) FROM productos WHERE disponible = true"),
    ]);
    res.json({
      pedidos_pendientes:     Number(pendientes.rows[0].count),
      pedidos_en_preparacion: Number(preparacion.rows[0].count),
      pedidos_entregados:     Number(entregados.rows[0].count),
      clientes_registrados:   Number(clientes.rows[0].count),
      productos_disponibles:  Number(disponibles.rows[0].count),
    });
  } catch (err) { next(err); }
}

// ── Clientes ──────────────────────────────────────────────────────────────────
async function listarUsuarios(req, res, next) {
  try {
    const { rows } = await db.query(
      `SELECT id, nombre, email, telefono, rol, puntos, activo, created_at
       FROM usuarios WHERE rol = 'cliente' ORDER BY created_at DESC`
    );
    res.json(rows);
  } catch (err) { next(err); }
}

async function detalleUsuario(req, res, next) {
  try {
    const { rows } = await db.query(
      'SELECT id, nombre, email, telefono, rol, puntos, activo, created_at FROM usuarios WHERE id = $1',
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Usuario no encontrado' });
    const pedidos = await db.query(
      'SELECT id, total, estado, created_at FROM pedidos WHERE usuario_id = $1 ORDER BY created_at DESC',
      [req.params.id]
    );
    res.json({ ...rows[0], pedidos: pedidos.rows });
  } catch (err) { next(err); }
}

async function cambiarEstadoUsuario(req, res, next) {
  try {
    const { activo } = req.body;
    const { rows } = await db.query(
      "UPDATE usuarios SET activo = $1 WHERE id = $2 AND rol = 'cliente' RETURNING id, activo",
      [activo, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Cliente no encontrado' });
    await db.query('INSERT INTO bitacora (admin_id, accion, detalle) VALUES ($1,$2,$3)',
      [req.user.id, 'Cambiar estado de usuario', `Usuario ${req.params.id} -> activo=${activo}`]);
    res.json(rows[0]);
  } catch (err) { next(err); }
}

// ── Usuarios administrativos ──────────────────────────────────────────────────

// GET /api/admin/admins — lista de usuarios administrativos
async function listarAdmins(req, res, next) {
  try {
    const { rows } = await db.query(
      `SELECT id, nombre, email, telefono, rol, activo, created_at
       FROM usuarios WHERE rol IN ('pedidos','supervisor','administrador')
       ORDER BY created_at DESC`
    );
    // Agrega permisos calculados a cada admin
    res.json(rows.map((u) => ({ ...u, permisos: PERMISOS[u.rol] || [] })));
  } catch (err) { next(err); }
}

// POST /api/admin/admins — crear usuario administrativo
async function crearAdmin(req, res, next) {
  try {
    const { nombre, email, password, telefono, rol } = req.body;
    const rolesValidos = ['pedidos', 'supervisor', 'administrador'];
    if (!rolesValidos.includes(rol)) {
      return res.status(400).json({ error: `Rol inválido. Debe ser: ${rolesValidos.join(', ')}` });
    }

    const existe = await db.query('SELECT id FROM usuarios WHERE email = $1', [email]);
    if (existe.rows.length) return res.status(409).json({ error: 'El correo ya está registrado' });

    const hash = await bcrypt.hash(password, 12);
    const { rows } = await db.query(
      `INSERT INTO usuarios (nombre, email, password_hash, telefono, rol)
       VALUES ($1,$2,$3,$4,$5) RETURNING id, nombre, email, rol, activo`,
      [nombre, email, hash, telefono, rol]
    );

    await db.query('INSERT INTO bitacora (admin_id, accion, detalle) VALUES ($1,$2,$3)',
      [req.user.id, 'Crear admin', `Nuevo admin ${rows[0].id} (${rol})`]);

    res.status(201).json({ ...rows[0], permisos: PERMISOS[rol] || [] });
  } catch (err) { next(err); }
}

// PUT /api/admin/admins/:id — editar nombre, email, teléfono o rol
async function editarAdmin(req, res, next) {
  try {
    const { nombre, email, telefono, rol } = req.body;
    const rolesValidos = ['pedidos', 'supervisor', 'administrador'];

    if (rol && !rolesValidos.includes(rol)) {
      return res.status(400).json({ error: `Rol inválido. Debe ser: ${rolesValidos.join(', ')}` });
    }

    // No permitir que un admin se cambie su propio rol
    if (Number(req.params.id) === req.user.id && rol && rol !== req.user.rol) {
      return res.status(400).json({ error: 'No puedes cambiar tu propio rol' });
    }

    const { rows } = await db.query(
      `UPDATE usuarios SET
         nombre   = COALESCE($1, nombre),
         email    = COALESCE($2, email),
         telefono = COALESCE($3, telefono),
         rol      = COALESCE($4, rol)
       WHERE id = $5 AND rol IN ('pedidos','supervisor','administrador')
       RETURNING id, nombre, email, rol, activo`,
      [nombre, email, telefono, rol, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Admin no encontrado' });

    await db.query('INSERT INTO bitacora (admin_id, accion, detalle) VALUES ($1,$2,$3)',
      [req.user.id, 'Editar admin', `Admin ${req.params.id} actualizado`]);

    res.json({ ...rows[0], permisos: PERMISOS[rows[0].rol] || [] });
  } catch (err) { next(err); }
}

// PATCH /api/admin/admins/:id/password — cambiar contraseña de un admin
async function cambiarPasswordAdmin(req, res, next) {
  try {
    const { password } = req.body;
    if (!password || password.length < 8) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres' });
    }
    const hash = await bcrypt.hash(password, 12);
    const { rows } = await db.query(
      "UPDATE usuarios SET password_hash = $1 WHERE id = $2 AND rol IN ('pedidos','supervisor','administrador') RETURNING id",
      [hash, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Admin no encontrado' });

    await db.query('INSERT INTO bitacora (admin_id, accion, detalle) VALUES ($1,$2,$3)',
      [req.user.id, 'Cambiar contraseña admin', `Admin ${req.params.id}`]);

    res.json({ mensaje: 'Contraseña actualizada' });
  } catch (err) { next(err); }
}

// PATCH /api/admin/admins/:id/estado — activar/desactivar admin
async function cambiarEstadoAdmin(req, res, next) {
  try {
    const { activo } = req.body;

    // No puede desactivarse a sí mismo
    if (Number(req.params.id) === req.user.id) {
      return res.status(400).json({ error: 'No puedes desactivar tu propia cuenta' });
    }

    const { rows } = await db.query(
      "UPDATE usuarios SET activo = $1 WHERE id = $2 AND rol IN ('pedidos','supervisor','administrador') RETURNING id, activo",
      [activo, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Admin no encontrado' });

    await db.query('INSERT INTO bitacora (admin_id, accion, detalle) VALUES ($1,$2,$3)',
      [req.user.id, 'Cambiar estado admin', `Admin ${req.params.id} -> activo=${activo}`]);

    res.json(rows[0]);
  } catch (err) { next(err); }
}

// ── Bitácora ──────────────────────────────────────────────────────────────────
async function bitacora(req, res, next) {
  try {
    const { rows } = await db.query(
      `SELECT b.id, b.accion, b.detalle, b.created_at, u.nombre AS admin
       FROM bitacora b LEFT JOIN usuarios u ON u.id = b.admin_id
       ORDER BY b.created_at DESC LIMIT 200`
    );
    res.json(rows);
  } catch (err) { next(err); }
}

module.exports = {
  dashboard,
  listarUsuarios, detalleUsuario, cambiarEstadoUsuario,
  listarAdmins, crearAdmin, editarAdmin, cambiarPasswordAdmin, cambiarEstadoAdmin,
  bitacora,
};