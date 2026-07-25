const db = require('../config/db');

// Público: solo productos disponibles
async function listarPublico(req, res, next) {
  try {
    const { categoria_id } = req.query;
    const params = [];
    let where = 'WHERE p.disponible = true';
    if (categoria_id) { params.push(categoria_id); where += ` AND p.categoria_id = $${params.length}`; }
    const { rows } = await db.query(
      `SELECT p.id, p.nombre, p.descripcion, p.precio, p.imagen_url, p.categoria_id, c.nombre AS categoria
       FROM productos p LEFT JOIN categorias c ON c.id = p.categoria_id
       ${where} ORDER BY p.id`, params
    );
    res.json(rows);
  } catch (err) { next(err); }
}

async function detallePublico(req, res, next) {
  try {
    const { rows } = await db.query(
      `SELECT p.*, c.nombre AS categoria FROM productos p
       LEFT JOIN categorias c ON c.id = p.categoria_id
       WHERE p.id = $1 AND p.disponible = true`, [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(rows[0]);
  } catch (err) { next(err); }
}

// Admin
async function listarAdmin(req, res, next) {
  try {
    const { rows } = await db.query(
      `SELECT p.*, c.nombre AS categoria FROM productos p
       LEFT JOIN categorias c ON c.id = p.categoria_id ORDER BY p.id DESC`
    );
    res.json(rows);
  } catch (err) { next(err); }
}

async function crear(req, res, next) {
  try {
    const { nombre, descripcion, precio, imagen_url, categoria_id } = req.body;
    const { rows } = await db.query(
      `INSERT INTO productos (nombre, descripcion, precio, imagen_url, categoria_id)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [nombre, descripcion, precio, imagen_url, categoria_id]
    );
    await registrarBitacora(req.user.id, 'Crear producto', nombre);
    res.status(201).json(rows[0]);
  } catch (err) { next(err); }
}

async function actualizar(req, res, next) {
  try {
    const { nombre, descripcion, precio, imagen_url, categoria_id, disponible } = req.body;
    const { rows } = await db.query(
      `UPDATE productos SET
        nombre = COALESCE($1, nombre), descripcion = COALESCE($2, descripcion),
        precio = COALESCE($3, precio), imagen_url = COALESCE($4, imagen_url),
        categoria_id = COALESCE($5, categoria_id), disponible = COALESCE($6, disponible)
       WHERE id = $7 RETURNING *`,
      [nombre, descripcion, precio, imagen_url, categoria_id, disponible, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Producto no encontrado' });
    await registrarBitacora(req.user.id, 'Actualizar producto', `id ${req.params.id}`);
    res.json(rows[0]);
  } catch (err) { next(err); }
}

async function eliminar(req, res, next) {
  try {
    // Baja lógica para no romper pedidos históricos
    const { rows } = await db.query(
      `UPDATE productos SET disponible = false WHERE id = $1 RETURNING id`, [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Producto no encontrado' });
    await registrarBitacora(req.user.id, 'Desactivar producto', `id ${req.params.id}`);
    res.json({ mensaje: 'Producto desactivado' });
  } catch (err) { next(err); }
}

async function registrarBitacora(adminId, accion, detalle) {
  await db.query('INSERT INTO bitacora (admin_id, accion, detalle) VALUES ($1,$2,$3)', [adminId, accion, detalle]);
}

module.exports = { listarPublico, detallePublico, listarAdmin, crear, actualizar, eliminar };
