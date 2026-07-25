const db = require('../config/db');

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
      pedidos_pendientes: Number(pendientes.rows[0].count),
      pedidos_en_preparacion: Number(preparacion.rows[0].count),
      pedidos_entregados: Number(entregados.rows[0].count),
      clientes_registrados: Number(clientes.rows[0].count),
      productos_disponibles: Number(disponibles.rows[0].count),
    });
  } catch (err) { next(err); }
}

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
    if (!rows[0]) return res.status(404).json({ error: 'Cliente no encontrado' });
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
      'UPDATE usuarios SET activo = $1 WHERE id = $2 AND rol = \'cliente\' RETURNING id, activo',
      [activo, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Cliente no encontrado' });
    await db.query('INSERT INTO bitacora (admin_id, accion, detalle) VALUES ($1,$2,$3)',
      [req.user.id, 'Cambiar estado de usuario', `Usuario ${req.params.id} -> activo=${activo}`]);
    res.json(rows[0]);
  } catch (err) { next(err); }
}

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

module.exports = { dashboard, listarUsuarios, detalleUsuario, cambiarEstadoUsuario, bitacora };
