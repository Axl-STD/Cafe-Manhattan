const db = require('../config/db');
const { calcularPuntosGanados, valorDescuentoPorPuntos } = require('../utils/puntos');
const { limpiarExpiradas } = require('./reservaController');

async function crear(req, res, next) {
  const client = await db.pool.connect();
  try {
    const { items, direccion_id, metodo_pago, puntos_a_canjear, tarjeta,
            promocion_id, descuento_porcentaje, descuento_monto } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'El pedido debe contener al menos un producto' });
    }

    // Limpiar reservas expiradas antes de procesar (mantenimiento pasivo)
    await limpiarExpiradas();

    await client.query('BEGIN');

    // ── VALIDACIÓN FINAL DE STOCK (Tarea 7) ──────────────────────────────────
    // Se valida dentro de la transacción con FOR UPDATE para prevenir
    // que dos pedidos simultáneos vacíen el mismo stock.
    const ids = items.map((i) => i.producto_id);
    const { rows: productos } = await client.query(
      `SELECT id, precio, disponible, stock FROM productos WHERE id = ANY($1::int[]) FOR UPDATE`,
      [ids]
    );

    let subtotal = 0;
    const detalle = [];

    for (const item of items) {
      const p = productos.find((x) => x.id === item.producto_id);
      if (!p || !p.disponible) {
        throw Object.assign(new Error(`Producto ${item.producto_id} no disponible`), { status: 400 });
      }
      const cantidad = Number(item.cantidad) || 1;
      const esCanje  = !!item.es_canje;

      // Validar stock real en este momento (Tarea 7: si no hay stock, rechazar sin cobrar ni descontar puntos)
      if (p.stock < cantidad) {
        throw Object.assign(
          new Error(`Stock insuficiente para "${p.nombre}". Disponible: ${p.stock}`),
          { status: 400 }
        );
      }

      const precioUnitario = esCanje ? 0.01 : Number(p.precio);
      subtotal += precioUnitario * cantidad;
      detalle.push({ producto_id: p.id, cantidad, precio_unitario: precioUnitario, es_canje: esCanje, stock: p.stock });
    }

    // ── DESCUENTO / PUNTOS ────────────────────────────────────────────────────
    let descuento = 0;
    let puntosCanjeados = 0;

    if (promocion_id) {
      // Tarea 8: verificar que el cliente no haya usado ya este cupón
      const { rows: usoRows } = await client.query(
        'SELECT id FROM uso_promociones WHERE promocion_id = $1 AND usuario_id = $2',
        [promocion_id, req.user.id]
      );
      if (usoRows.length > 0) {
        throw Object.assign(new Error('Ya utilizaste este cupón'), { status: 400 });
      }
      const { rows: promoRows } = await client.query(
        `SELECT * FROM promociones WHERE id = $1 AND activo = true
         AND fecha_inicio <= CURRENT_DATE AND fecha_fin >= CURRENT_DATE`,
        [promocion_id]
      );
      if (!promoRows[0]) throw Object.assign(new Error('Promoción no válida o expirada'), { status: 400 });
      descuento = subtotal * (Number(promoRows[0].descuento_porcentaje) / 100);
    } else if (puntos_a_canjear && puntos_a_canjear > 0) {
      puntosCanjeados = puntos_a_canjear;
      descuento = Math.min(valorDescuentoPorPuntos(puntosCanjeados), subtotal);
    } else if (descuento_porcentaje && Number(descuento_porcentaje) > 0) {
      descuento = subtotal * (Number(descuento_porcentaje) / 100);
    } else if (descuento_monto && Number(descuento_monto) > 0) {
      descuento = Math.min(Number(descuento_monto), subtotal);
    }

    if (puntosCanjeados > 0) {
      const { rows: uRows } = await client.query(
        'SELECT puntos FROM usuarios WHERE id = $1 FOR UPDATE', [req.user.id]
      );
      if ((uRows[0]?.puntos || 0) < puntosCanjeados) {
        throw Object.assign(new Error('Puntos insuficientes'), { status: 400 });
      }
    }

    if (metodo_pago === 'tarjeta' && !validarTarjeta(tarjeta)) {
      throw Object.assign(new Error('Datos de tarjeta inválidos'), { status: 400 });
    }

    const total = Math.max(subtotal - descuento, 0);
    const totalSinCanjes = detalle
      .filter((d) => !d.es_canje)
      .reduce((sum, d) => sum + Number(d.precio_unitario) * d.cantidad, 0);
    const puntosGanados = calcularPuntosGanados(Math.max(totalSinCanjes - descuento, 0));

    // ── CREAR PEDIDO ──────────────────────────────────────────────────────────
    const { rows: pedidoRows } = await client.query(
      `INSERT INTO pedidos (usuario_id, direccion_id, subtotal, descuento, total, metodo_pago, puntos_canjeados, puntos_ganados)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [req.user.id, direccion_id, subtotal, descuento, total, metodo_pago || 'efectivo', puntosCanjeados, puntosGanados]
    );
    const pedido = pedidoRows[0];

    // ── DESCONTAR STOCK (Tarea 4: inventario unificado, atómico) ─────────────
    for (const d of detalle) {
      await client.query(
        'INSERT INTO pedido_detalle (pedido_id, producto_id, cantidad, precio_unitario, es_canje) VALUES ($1,$2,$3,$4,$5)',
        [pedido.id, d.producto_id, d.cantidad, d.precio_unitario, d.es_canje]
      );
      // WHERE stock >= cantidad garantiza que no quede negativo aunque dos transacciones compitan
      const { rows: stockRows } = await client.query(
        'UPDATE productos SET stock = stock - $1 WHERE id = $2 AND stock >= $1 RETURNING stock',
        [d.cantidad, d.producto_id]
      );
      if (!stockRows[0]) {
        // Otro pedido llegó primero y agotó el stock — rollback completo
        throw Object.assign(
          new Error(`Stock agotado para el producto ${d.producto_id} al confirmar`),
          { status: 400 }
        );
      }
    }

    // ── LIBERAR RESERVAS del carrito del cliente (Tarea 6) ───────────────────
    await client.query(
      'DELETE FROM reservas_inventario WHERE usuario_id = $1',
      [req.user.id]
    );

    // ── LEDGER DE PUNTOS ──────────────────────────────────────────────────────
    if (puntosGanados > 0) {
      await client.query(
        `INSERT INTO transaccion_puntos (cliente_id, tipo, puntos, referencia_tipo, referencia_id)
         VALUES ($1,'EARN',$2,'ORDER',$3)`,
        [req.user.id, puntosGanados, pedido.id]
      );
    }
    if (puntosCanjeados > 0) {
      await client.query(
        `INSERT INTO transaccion_puntos (cliente_id, tipo, puntos, referencia_tipo, referencia_id)
         VALUES ($1,'REDEEM',$2,'ORDER',$3)`,
        [req.user.id, -puntosCanjeados, pedido.id]
      );
    }
    await client.query(
      'UPDATE usuarios SET puntos = puntos - $1 + $2 WHERE id = $3',
      [puntosCanjeados, puntosGanados, req.user.id]
    );

    // ── MARCAR PROMOCIÓN COMO USADA (Tarea 8) ────────────────────────────────
    if (promocion_id) {
      await client.query(
        'INSERT INTO uso_promociones (promocion_id, usuario_id, pedido_id) VALUES ($1,$2,$3)',
        [promocion_id, req.user.id, pedido.id]
      );
    }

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
  return t.numero?.length > 0 && t.cvv?.length > 0 && t.vencimiento?.length > 0;
}

async function misPedidos(req, res, next) {
  try {
    const { rows } = await db.query(
      `SELECT id, subtotal, descuento, total, metodo_pago, estado, created_at
       FROM pedidos WHERE usuario_id = $1 ORDER BY created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) { next(err); }
}

async function detalleCliente(req, res, next) {
  try {
    const { rows } = await db.query(
      `SELECT p.id, p.subtotal, p.descuento, p.total, p.metodo_pago, p.estado, p.created_at, d.direccion
       FROM pedidos p LEFT JOIN direcciones d ON d.id = p.direccion_id
       WHERE p.id = $1 AND p.usuario_id = $2`,
      [req.params.id, req.user.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Pedido no encontrado' });
    const detalle = await db.query(
      `SELECT pd.cantidad, pd.precio_unitario, pd.es_canje, pr.nombre, pr.imagen_url
       FROM pedido_detalle pd JOIN productos pr ON pr.id = pd.producto_id
       WHERE pd.pedido_id = $1`,
      [req.params.id]
    );
    res.json({ ...rows[0], detalle: detalle.rows });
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
       LEFT JOIN direcciones d ON d.id = p.direccion_id WHERE p.id = $1`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Pedido no encontrado' });
    const detalle = await db.query(
      `SELECT pd.cantidad, pd.precio_unitario, pd.es_canje, pr.nombre
       FROM pedido_detalle pd JOIN productos pr ON pr.id = pd.producto_id
       WHERE pd.pedido_id = $1`,
      [req.params.id]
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
      'UPDATE pedidos SET estado = $1 WHERE id = $2 RETURNING *',
      [estado, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Pedido no encontrado' });

    // Si se cancela, devolver stock (Tarea 6: liberación de inventario al cancelar)
    if (estado === 'Cancelado') {
      const detalle = await db.query(
        'SELECT producto_id, cantidad FROM pedido_detalle WHERE pedido_id = $1',
        [req.params.id]
      );
      for (const d of detalle.rows) {
        await db.query(
          'UPDATE productos SET stock = stock + $1 WHERE id = $2',
          [d.cantidad, d.producto_id]
        );
      }
    }

    await db.query('INSERT INTO bitacora (admin_id, accion, detalle) VALUES ($1,$2,$3)',
      [req.user.id, 'Cambiar estado de pedido', `Pedido ${req.params.id} -> ${estado}`]);
    res.json(rows[0]);
  } catch (err) { next(err); }
}

module.exports = { crear, misPedidos, detalleCliente, listarTodos, detalleAdmin, cambiarEstado };