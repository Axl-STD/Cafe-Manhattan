const db = require('../config/db');
const { calcularPuntosGanados, valorDescuentoPorPuntos } = require('../utils/puntos');

// Crea un pedido de forma transaccional: valida productos/precios en servidor,
// calcula totales, aplica canje de puntos y/o promociones si corresponden.
async function crear(req, res, next) {
  const client = await db.pool.connect();
  try {
    const { items, direccion_id, metodo_pago, puntos_a_canjear, tarjeta, promocion_id } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'El pedido debe contener al menos un producto' });
    }

    await client.query('BEGIN');

    // Traer precios reales desde la BD
    const ids = items.map((i) => i.producto_id);
    const { rows: productos } = await client.query(
      `SELECT id, precio, disponible FROM productos WHERE id = ANY($1::int[])`, [ids]
    );
    let subtotal = 0;
    const detalle = items.map((item) => {
      const p = productos.find((x) => x.id === item.producto_id);
      if (!p || !p.disponible) throw Object.assign(new Error('Producto no disponible'), { status: 400 });
      const cantidad    = Number(item.cantidad) || 1;
      const esCanje     = !!item.es_canje;
      const precioUnitario = esCanje ? 0.01 : Number(p.precio);
      subtotal += precioUnitario * cantidad;
      return { producto_id: p.id, cantidad, precio_unitario: precioUnitario, es_canje: esCanje };
    });

    // 1. Canje de puntos
    let descuentoPuntos = 0;
    let puntosCanjeados = 0;
    if (puntos_a_canjear && puntos_a_canjear > 0) {
      const { rows: userRows } = await client.query('SELECT puntos FROM usuarios WHERE id = $1 FOR UPDATE', [req.user.id]);
      const disponibles = userRows[0]?.puntos || 0;
      if (puntos_a_canjear > disponibles) throw Object.assign(new Error('Puntos insuficientes'), { status: 400 });
      puntosCanjeados = puntos_a_canjear;
      descuentoPuntos = Math.min(valorDescuentoPorPuntos(puntosCanjeados), subtotal);
    }

    // 2. Descuento por Promoción
    let descuentoPromo = 0;
    if (promocion_id) {
      const { rows: promoRows } = await client.query(
        `SELECT descuento_porcentaje FROM promociones 
         WHERE id = $1 AND activo = true AND CURRENT_DATE BETWEEN fecha_inicio AND fecha_fin`,
        [promocion_id]
      );
      if (promoRows.length === 0) {
        throw Object.assign(new Error('La promoción no existe o ya no está vigente'), { status: 400 });
      }
      const porcentaje = Number(promoRows[0].descuento_porcentaje) || 0;
      descuentoPromo = (subtotal * porcentaje) / 100;
    }

    if (metodo_pago === 'tarjeta') {
      const valido = validarTarjeta(tarjeta);
      if (!valido) throw Object.assign(new Error('Datos de tarjeta inválidos'), { status: 400 });
    }

    // Sumar descuentos totales (sin exceder el subtotal)
    const descuentoTotal = Math.min(descuentoPuntos + descuentoPromo, subtotal);
    const total = Math.max(subtotal - descuentoTotal, 0);

    // Solo los ítems que NO son canje generan puntos
    const totalSinCanjes = detalle
      .filter((d) => !d.es_canje)
      .reduce((sum, d) => sum + Number(d.precio_unitario) * d.cantidad, 0);
    const puntosGanados = calcularPuntosGanados(Math.max(totalSinCanjes - descuentoTotal, 0));

    const { rows: pedidoRows } = await client.query(
      `INSERT INTO pedidos (usuario_id, direccion_id, subtotal, descuento, total, metodo_pago, puntos_canjeados, puntos_ganados)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [req.user.id, direccion_id, subtotal, descuentoTotal, total, metodo_pago || 'efectivo', puntosCanjeados, puntosGanados]
    );
    const pedido = pedidoRows[0];

    for (const d of detalle) {
      await client.query(
        'INSERT INTO pedido_detalle (pedido_id, producto_id, cantidad, precio_unitario, es_canje) VALUES ($1,$2,$3,$4,$5)',
        [pedido.id, d.producto_id, d.cantidad, d.precio_unitario, d.es_canje || false]
      );
    }

    // Registrar movimiento 'Ganar' en el ledger si acumuló puntos
    if (puntosGanados > 0) {
      await client.query(
        `INSERT INTO transaccion_puntos (cliente_id, tipo, puntos, referencia_tipo, referencia_id)
         VALUES ($1, 'Ganar', $2, 'PEDIDO', $3)`,
        [req.user.id, puntosGanados, pedido.id]
      );
    }

    await client.query(
      'UPDATE usuarios SET puntos = puntos - $1 + $2 WHERE id = $3',
      [puntosCanjeados, puntosGanados, req.user.id]
    );

    await client.query('COMMIT');
    res.status(201).json({ ...pedido, detalle });
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
}

function validarTarjeta(t) {
  if (!t) return false;
  const numero = String(t.numero || '').replace(/\s/g, '');
  const cvv = String(t.cvv || '');
  const vencimiento = String(t.vencimiento || '');
  return /^\d{16}$/.test(numero) && /^\d{3,4}$/.test(cvv) && /^(0[1-9]|1[0-2])\/\d{2}$/.test(vencimiento);
}

async function misPedidos(req, res, next) {
  try {
    const { rows } = await db.query(
      `SELECT id, subtotal, descuento, total, metodo_pago, estado, created_at
       FROM pedidos WHERE usuario_id = $1 ORDER BY created_at DESC`, [req.user.id]
    );
    res.json(rows);
  } catch (err) { next(err); }
}

async function listarTodos(req, res, next) {
  try {
    const { rows } = await db.query(
      `SELECT p.*, u.nombre AS cliente FROM pedidos p
       JOIN usuarios u ON u.id = p.usuario_id ORDER BY p.created_at DESC`
    );
    res.json(rows);
  } catch (err) { next(err); }
}

async function detalleAdmin(req, res, next) {
  try {
    const { rows } = await db.query(
      `SELECT p.*, u.nombre AS cliente, u.email, d.direccion
       FROM pedidos p JOIN usuarios u ON u.id = p.usuario_id
       LEFT JOIN direcciones d ON d.id = p.direccion_id WHERE p.id = $1`, [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Pedido no encontrado' });
    const detalle = await db.query(
      `SELECT pd.cantidad, pd.precio_unitario, pr.nombre FROM pedido_detalle pd
       JOIN productos pr ON pr.id = pd.producto_id WHERE pd.pedido_id = $1`, [req.params.id]
    );
    res.json({ ...rows[0], detalle: detalle.rows });
  } catch (err) { next(err); }
}

async function cambiarEstado(req, res, next) {
  try {
    const { estado } = req.body;
    const validos = ['Pendiente', 'En preparación', 'En camino', 'Entregado', 'Cancelado'];
    if (!validos.includes(estado)) return res.status(400).json({ error: 'Estado inválido' });
    const { rows } = await db.query(
      'UPDATE pedidos SET estado = $1 WHERE id = $2 RETURNING *', [estado, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Pedido no encontrado' });
    await db.query('INSERT INTO bitacora (admin_id, accion, detalle) VALUES ($1,$2,$3)',
      [req.user.id, 'Cambiar estado de pedido', `Pedido ${req.params.id} -> ${estado}`]);
    res.json(rows[0]);
  } catch (err) { next(err); }
}

module.exports = { 
  crear, 
  misPedidos, 
  listarTodos, 
  detalleAdmin, 
  cambiarEstado 
};