const db = require('../config/db');

const MINUTOS_EXPIRACION = 30;

/**
 * POST /api/reservas
 * Reserva temporalmente unidades cuando el cliente agrega al carrito.
 * Si dos usuarios intentan reservar la última unidad, solo el primero en
 * confirmar la reserva tendrá éxito (FOR UPDATE en productos).
 * Body: { producto_id, cantidad }
 */
async function reservar(req, res, next) {
  const { producto_id, cantidad } = req.body;
  if (!producto_id || !cantidad || cantidad < 1) {
    return res.status(400).json({ error: 'producto_id y cantidad requeridos' });
  }

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    // Lock en el producto para evitar race condition
    const { rows: pRows } = await client.query(
      'SELECT id, stock, disponible FROM productos WHERE id = $1 FOR UPDATE',
      [producto_id]
    );
    if (!pRows[0] || !pRows[0].disponible) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Producto no disponible' });
    }

    // Stock disponible = stock real - unidades ya reservadas por otros usuarios
    const { rows: resRows } = await client.query(
      `SELECT COALESCE(SUM(cantidad), 0) AS reservado
       FROM reservas_inventario
       WHERE producto_id = $1 AND expira_en > now()`,
      [producto_id]
    );
    const reservado = Number(resRows[0].reservado);
    const stockReal = Number(pRows[0].stock);
    const stockDisponible = stockReal - reservado;

    if (cantidad > stockDisponible) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        error: 'Stock insuficiente',
        stock_disponible: stockDisponible,
      });
    }

    // Si ya tiene una reserva activa para este producto, actualiza la cantidad
    const expira = new Date(Date.now() + MINUTOS_EXPIRACION * 60 * 1000);
    const { rows: existe } = await client.query(
      `SELECT id FROM reservas_inventario
       WHERE usuario_id = $1 AND producto_id = $2 AND expira_en > now()`,
      [req.user.id, producto_id]
    );

    let reserva;
    if (existe[0]) {
      const { rows } = await client.query(
        `UPDATE reservas_inventario SET cantidad = $1, expira_en = $2
         WHERE id = $3 RETURNING *`,
        [cantidad, expira, existe[0].id]
      );
      reserva = rows[0];
    } else {
      const { rows } = await client.query(
        `INSERT INTO reservas_inventario (usuario_id, producto_id, cantidad, expira_en)
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [req.user.id, producto_id, cantidad, expira]
      );
      reserva = rows[0];
    }

    await client.query('COMMIT');
    res.status(201).json({ reserva, stock_disponible: stockDisponible - cantidad });
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
}

/**
 * DELETE /api/reservas/:producto_id
 * Libera la reserva de un producto específico del carrito del usuario.
 * Se llama cuando el cliente elimina un producto del carrito.
 */
async function liberar(req, res, next) {
  try {
    await db.query(
      `DELETE FROM reservas_inventario
       WHERE usuario_id = $1 AND producto_id = $2`,
      [req.user.id, req.params.producto_id]
    );
    res.json({ mensaje: 'Reserva liberada' });
  } catch (err) { next(err); }
}

/**
 * DELETE /api/reservas
 * Libera TODAS las reservas del usuario (vaciar carrito / cancelar).
 */
async function liberarTodas(req, res, next) {
  try {
    await db.query(
      'DELETE FROM reservas_inventario WHERE usuario_id = $1',
      [req.user.id]
    );
    res.json({ mensaje: 'Todas las reservas liberadas' });
  } catch (err) { next(err); }
}

/**
 * GET /api/reservas
 * Devuelve las reservas activas del usuario con info del producto.
 * Útil para que el frontend reconstruya el carrito al recargar la página.
 */
async function misReservas(req, res, next) {
  try {
    const { rows } = await db.query(
      `SELECT r.id, r.producto_id, r.cantidad, r.expira_en,
              p.nombre, p.precio, p.imagen_url, p.stock
       FROM reservas_inventario r
       JOIN productos p ON p.id = r.producto_id
       WHERE r.usuario_id = $1 AND r.expira_en > now()
       ORDER BY r.created_at`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) { next(err); }
}

/**
 * Función interna (no ruta): limpia reservas expiradas globalmente.
 * Se llama automáticamente cada vez que se crea un pedido,
 * evitando acumulación de reservas fantasma en la DB.
 */
async function limpiarExpiradas() {
  try {
    const { rowCount } = await db.query(
      'DELETE FROM reservas_inventario WHERE expira_en <= now()'
    );
    if (rowCount > 0) console.log(`[reservas] ${rowCount} reservas expiradas eliminadas`);
  } catch (err) {
    console.error('[reservas] Error limpiando expiradas:', err.message);
  }
}

module.exports = { reservar, liberar, liberarTodas, misReservas, limpiarExpiradas };
