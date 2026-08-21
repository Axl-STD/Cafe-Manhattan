const db = require('../config/db');

async function listarPublico(req, res, next) {
  try {
    const { categoria_id } = req.query;
    const params = [];
    let where = 'WHERE p.disponible = true';
    if (categoria_id) { params.push(categoria_id); where += ` AND p.categoria_id = $${params.length}`; }
    const { rows } = await db.query(
      `SELECT p.id, p.nombre, p.descripcion, p.precio, p.imagen_url, p.categoria_id, p.stock, c.nombre AS categoria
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
    const { nombre, descripcion, precio, imagen_url, categoria_id, stock } = req.body;
    const { rows } = await db.query(
      `INSERT INTO productos (nombre, descripcion, precio, imagen_url, categoria_id, stock)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [nombre, descripcion, precio, imagen_url, categoria_id, stock ?? 0]
    );
    await registrarBitacora(req.user.id, 'Crear producto', nombre);
    res.status(201).json(rows[0]);
  } catch (err) { next(err); }
}

async function actualizar(req, res, next) {
  try {
    const { nombre, descripcion, precio, imagen_url, categoria_id, disponible, stock } = req.body;
    const { rows } = await db.query(
      `UPDATE productos SET
        nombre = COALESCE($1, nombre), descripcion = COALESCE($2, descripcion),
        precio = COALESCE($3, precio), imagen_url = COALESCE($4, imagen_url),
        categoria_id = COALESCE($5, categoria_id), disponible = COALESCE($6, disponible),
        stock = COALESCE($7, stock)
       WHERE id = $8 RETURNING *`,
      [nombre, descripcion, precio, imagen_url, categoria_id, disponible, stock, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Producto no encontrado' });
    await registrarBitacora(req.user.id, 'Actualizar producto', `id ${req.params.id}`);
    res.json(rows[0]);
  } catch (err) { next(err); }
}

// Ajuste manual de stock (reabastecer), separado de "actualizar" para que quede claro en bitácora.
async function ajustarStock(req, res, next) {
  try {
    const { cantidad } = req.body; // puede ser positivo (reabastecer) o negativo (merma)
    const { rows } = await db.query(
      `UPDATE productos SET stock = stock + $1 WHERE id = $2 AND stock + $1 >= 0 RETURNING *`,
      [cantidad, req.params.id]
    );
    if (!rows[0]) return res.status(400).json({ error: 'Producto no encontrado o stock insuficiente para ese ajuste' });
    await registrarBitacora(req.user.id, 'Ajustar stock', `id ${req.params.id} (${cantidad > 0 ? '+' : ''}${cantidad})`);
    res.json(rows[0]);
  } catch (err) { next(err); }
}

async function eliminar(req, res, next) {
  try {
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

module.exports = { listarPublico, detallePublico, listarAdmin, crear, actualizar, ajustarStock, eliminar };