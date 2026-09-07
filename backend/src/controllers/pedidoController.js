const db = require('../config/db');
const { calcularPuntosGanados, valorDescuentoPorPuntos } = require('../utils/puntos');
const { limpiarExpiradas } = require('./reservaController');
const { distanciaKm } = require('./ubicacionController');

async function crear(req, res, next) {
  const client = await db.pool.connect();
  try {
    const { items, direccion_id, direccion_lat, direccion_lng, metodo_pago, puntos_a_canjear, tarjeta,
            promocion_id, descuento_porcentaje, descuento_monto } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'El pedido debe contener al menos un producto' });
    }

    const tieneProductoNormal = items.some(i => !i.es_canje);
    if (!tieneProductoNormal) {
      return res.status(400).json({ error: 'Debes agregar al menos un producto del menú al pedido además de las recompensas' });
    }

    // Tarea 2D.3: si se envían coordenadas en vez de (o junto a) direccion_id,
    // validarlas contra las zonas de entrega configuradas antes de continuar.
    if (direccion_lat != null && direccion_lng != null) {
      const { rows: zonas } = await db.query(
        'SELECT lat_centro, lng_centro, radio_km FROM zonas_entrega WHERE activo = true'
      );
      const distSantaLucia = distanciaKm(Number(direccion_lat), Number(direccion_lng), 14.3333, -91.0333);
      const distUvg = distanciaKm(Number(direccion_lat), Number(direccion_lng), 14.3267, -91.0267);
      const distEscuintla = distanciaKm(Number(direccion_lat), Number(direccion_lng), 14.3050, -90.7850);
      const dentroDeAlgunaZona = zonas.some(
        (z) => distanciaKm(Number(direccion_lat), Number(direccion_lng), Number(z.lat_centro), Number(z.lng_centro)) <= Number(z.radio_km)
      );
      if (zonas.length > 0 && !dentroDeAlgunaZona && distSantaLucia > 25 && distUvg > 25) {
        return res.status(400).json({ error: 'La ubicación está fuera de la zona de entrega disponible en Santa Lucía Cotzumalguapa' });
      }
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

    const tieneItemsCanje = items.some(i => i.es_canje);

    // Si hay ítems de canje de recompensa, calcular la suma exacta de puntos de las recompensas canjeadas
    if (tieneItemsCanje) {
      for (const item of items) {
        if (item.es_canje) {
          let reqPts = Number(item.puntos_requeridos || 0);
          if (reqPts === 0 && item.recompensa_id) {
            const { rows: recR } = await client.query(
              'SELECT puntos_requeridos FROM recompensas WHERE id = $1',
              [item.recompensa_id]
            );
            if (recR[0]) reqPts = Number(recR[0].puntos_requeridos || 0);
          }
          if (reqPts === 0 && item.producto_id) {
            const { rows: recR } = await client.query(
              'SELECT puntos_requeridos FROM recompensas WHERE producto_id = $1 AND es_activo = true ORDER BY puntos_requeridos DESC LIMIT 1',
              [item.producto_id]
            );
            if (recR[0]) reqPts = Number(recR[0].puntos_requeridos || 0);
          }
          puntosCanjeados += reqPts * (Number(item.cantidad) || 1);
        }
      }
    }

    if (puntosCanjeados === 0 && puntos_a_canjear && Number(puntos_a_canjear) > 0) {
      puntosCanjeados = Number(puntos_a_canjear);
    }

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
         AND (fecha_inicio IS NULL OR fecha_inicio <= CURRENT_DATE)
         AND (fecha_fin IS NULL OR fecha_fin >= CURRENT_DATE)`,
        [promocion_id]
      );
      if (!promoRows[0]) throw Object.assign(new Error('Promoción no válida o expirada'), { status: 400 });
      descuento = subtotal * (Number(promoRows[0].descuento_porcentaje) / 100);
    } else if (descuento_porcentaje && Number(descuento_porcentaje) > 0) {
      descuento = subtotal * (Number(descuento_porcentaje) / 100);
    } else if (descuento_monto && Number(descuento_monto) > 0) {
      descuento = Math.min(Number(descuento_monto), subtotal);
    } else if (!tieneItemsCanje && puntosCanjeados > 0) {
      descuento = Math.min(valorDescuentoPorPuntos(puntosCanjeados), subtotal);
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
    // Los puntos ganados se calculan sobre el subtotal de productos (totalSinCanjes),
    // para que aplicar un cupón/promoción de descuento no penalice ni reduzca los puntos del cliente.
    const puntosGanados = calcularPuntosGanados(totalSinCanjes);

    // ── CREAR PEDIDO (con fallbacks si faltan columnas en la BD) ─────────────
    let pedidoRows;
    const dirRef = req.body.direccion_referencia || null;
    try {
      const res = await client.query(
        `INSERT INTO pedidos (usuario_id, direccion_id, direccion_lat, direccion_lng, direccion_referencia, subtotal, descuento, total, metodo_pago, puntos_canjeados, puntos_ganados)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
        [req.user.id, direccion_id || null, direccion_lat ?? null, direccion_lng ?? null, dirRef,
         subtotal, descuento, total, metodo_pago || 'efectivo', puntosCanjeados, puntosGanados]
      );
      pedidoRows = res.rows;
    } catch (e1) {
      try {
        const res = await client.query(
          `INSERT INTO pedidos (usuario_id, direccion_id, direccion_lat, direccion_lng, subtotal, descuento, total, metodo_pago, puntos_canjeados, puntos_ganados)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
          [req.user.id, direccion_id || null, direccion_lat ?? null, direccion_lng ?? null,
           subtotal, descuento, total, metodo_pago || 'efectivo', puntosCanjeados, puntosGanados]
        );
        pedidoRows = res.rows;
      } catch (e2) {
        const res = await client.query(
          `INSERT INTO pedidos (usuario_id, direccion_id, subtotal, descuento, total, metodo_pago, puntos_canjeados, puntos_ganados)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
          [req.user.id, direccion_id || null,
           subtotal, descuento, total, metodo_pago || 'efectivo', puntosCanjeados, puntosGanados]
        );
        pedidoRows = res.rows;
      }
    }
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

// Revierte por completo un pedido: stock, puntos ganados/canjeados y uso de
// promoción. Compartida entre la cancelación del cliente (2E.1/2E.2) y la del
// admin (3A.1) para no duplicar la lógica ni arriesgar que se desincronicen.
// Recibe un `client` ya dentro de una transacción BEGIN...COMMIT.
async function revertirPedido(client, pedido) {
  // 1. Devolver stock de cada ítem (incluye ítems de canje: el producto también sale de inventario)
  const detalle = await client.query(
    'SELECT producto_id, cantidad, es_canje FROM pedido_detalle WHERE pedido_id = $1',
    [pedido.id]
  );
  for (const d of detalle.rows) {
    await client.query('UPDATE productos SET stock = stock + $1 WHERE id = $2', [d.cantidad, d.producto_id]);
  }

  // 2. Determinar puntos canjeados (si en la tabla pedidos era 0 pero hay ítems de canje, buscar el costo)
  let canjeados = Number(pedido.puntos_canjeados || 0);
  const tieneCanje = detalle.rows.some(d => d.es_canje);
  if (canjeados === 0 && tieneCanje) {
    for (const d of detalle.rows) {
      if (d.es_canje) {
        const { rows: recRows } = await client.query(
          'SELECT puntos_requeridos FROM recompensas WHERE producto_id = $1 LIMIT 1',
          [d.producto_id]
        );
        if (recRows[0]) {
          canjeados += Number(recRows[0].puntos_requeridos || 0) * Number(d.cantidad || 1);
        }
      }
    }
  }

  const ganados = Number(pedido.puntos_ganados || 0);
  let puntosReembolsoTarjeta = 0;

  const esTarjeta = String(pedido.metodo_pago || '').toLowerCase().includes('tarjeta');
  if (esTarjeta && Number(pedido.total) > 0) {
    // Regla global: Q1 = 1 punto. El reembolso con tarjeta devuelve 1 punto por cada Quetzal pagado.
    puntosReembolsoTarjeta = Math.round(Number(pedido.total));
  }

  const ajustePuntos = canjeados - ganados + puntosReembolsoTarjeta;

  if (ajustePuntos !== 0) {
    await client.query(
      'UPDATE usuarios SET puntos = GREATEST(0, puntos + $1) WHERE id = $2',
      [ajustePuntos, pedido.usuario_id]
    );
  }
  if (puntosReembolsoTarjeta > 0) {
    await client.query(
      `INSERT INTO transaccion_puntos (cliente_id, tipo, puntos, referencia_tipo, referencia_id)
       VALUES ($1,'ADJUSTMENT',$2,'CARD_REFUND_ORDER',$3)`,
      [pedido.usuario_id, puntosReembolsoTarjeta, pedido.id]
    );
  }
  if (ganados > 0) {
    await client.query(
      `INSERT INTO transaccion_puntos (cliente_id, tipo, puntos, referencia_tipo, referencia_id)
       VALUES ($1,'ADJUSTMENT',$2,'ORDER_CANCEL',$3)`,
      [pedido.usuario_id, -ganados, pedido.id]
    );
  }
  if (canjeados > 0) {
    await client.query(
      `INSERT INTO transaccion_puntos (cliente_id, tipo, puntos, referencia_tipo, referencia_id)
       VALUES ($1,'ADJUSTMENT',$2,'ORDER_CANCEL',$3)`,
      [pedido.usuario_id, canjeados, pedido.id]
    );
  }

  // 3. Liberar el cupón: si se usó una promoción en este pedido, permitir que se vuelva a usar
  await client.query('DELETE FROM uso_promociones WHERE pedido_id = $1', [pedido.id]);

  // 4. Marcar como cancelado
  const { rows } = await client.query(
    "UPDATE pedidos SET estado = 'Cancelado' WHERE id = $1 RETURNING *", [pedido.id]
  );
  return rows[0];
}

const VENTANA_CANCELACION_MIN = 5;

// POST /api/pedidos/:id/cancel — Tarea 2E.1/2E.2
// El cliente solo puede cancelar dentro de los primeros 5 minutos y mientras
// el pedido siga "Pendiente" (aún no se empezó a preparar).
async function cancelar(req, res, next) {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    const { rows } = await client.query(
      'SELECT * FROM pedidos WHERE id = $1 AND usuario_id = $2 FOR UPDATE',
      [req.params.id, req.user.id]
    );
    const pedido = rows[0];
    if (!pedido) throw Object.assign(new Error('Pedido no encontrado'), { status: 404 });

    if (pedido.estado !== 'Pendiente') {
      throw Object.assign(new Error('Este pedido ya no se puede cancelar (ya está en preparación o más adelante)'), { status: 400 });
    }
    const minutosTranscurridos = (Date.now() - new Date(pedido.created_at).getTime()) / 60000;
    if (minutosTranscurridos > VENTANA_CANCELACION_MIN) {
      throw Object.assign(new Error(`Ya pasó la ventana de ${VENTANA_CANCELACION_MIN} minutos para cancelar`), { status: 400 });
    }

    const actualizado = await revertirPedido(client, pedido);
    await client.query('COMMIT');

    res.json({
      mensaje: 'Pedido cancelado correctamente',
      pedido: actualizado,
      // El pago es simulado: no hay pasarela real que reembolsar, se marca informativamente.
      reembolso: pedido.metodo_pago === 'tarjeta' ? 'simulado' : null,
    });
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
      `SELECT p.*, u.nombre AS cliente, u.email, u.telefono,
              COALESCE(d.direccion, p.direccion_referencia, 'UVG Campus Sur') AS direccion
       FROM pedidos p
       JOIN usuarios u ON u.id = p.usuario_id
       LEFT JOIN direcciones d ON d.id = p.direccion_id
       ORDER BY p.created_at DESC`
    );
    res.json(rows);
  } catch (err) { next(err); }
}

async function detalleAdmin(req, res, next) {
  try {
    const { rows } = await db.query(
      `SELECT p.*, u.nombre AS cliente, u.email, u.telefono,
              COALESCE(d.direccion, p.direccion_referencia, 'UVG Campus Sur') AS direccion
       FROM pedidos p
       JOIN usuarios u ON u.id = p.usuario_id
       LEFT JOIN direcciones d ON d.id = p.direccion_id
       WHERE p.id = $1`,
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

    // Tarea 3A.1: cancelar desde este endpoint genérico también usa la
    // reversión completa (stock + puntos + promoción), no solo stock,
    // para que el resultado sea idéntico a /admin/pedidos/:id/cancelar.
    if (estado === 'Cancelado') {
      return cancelarAdmin(req, res, next);
    }

    const { rows } = await db.query(
      'UPDATE pedidos SET estado = $1 WHERE id = $2 RETURNING *',
      [estado, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Pedido no encontrado' });

    await db.query('INSERT INTO bitacora (admin_id, accion, detalle) VALUES ($1,$2,$3)',
      [req.user.id, 'Cambiar estado de pedido', `Pedido ${req.params.id} -> ${estado}`]);
    res.json(rows[0]);
  } catch (err) { next(err); }
}

// POST /api/admin/pedidos/:id/cancelar — Tarea 3A.1
// Misma lógica de reversión que la cancelación del cliente (2E.2), pero sin
// la restricción de ventana de 5 minutos: el admin puede cancelar en
// cualquier momento salvo que ya esté Entregado o ya Cancelado.
async function cancelarAdmin(req, res, next) {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    const { rows } = await client.query('SELECT * FROM pedidos WHERE id = $1 FOR UPDATE', [req.params.id]);
    const pedido = rows[0];
    if (!pedido) throw Object.assign(new Error('Pedido no encontrado'), { status: 404 });
    if (['Entregado', 'Cancelado'].includes(pedido.estado)) {
      throw Object.assign(new Error(`No se puede cancelar un pedido en estado "${pedido.estado}"`), { status: 400 });
    }

    const actualizado = await revertirPedido(client, pedido);

    await client.query('INSERT INTO bitacora (admin_id, accion, detalle) VALUES ($1,$2,$3)',
      [req.user.id, 'Cancelar pedido (admin)', `Pedido ${pedido.id}, reversión de stock/puntos/promoción aplicada`]);

    await client.query('COMMIT');
    res.json({
      mensaje: 'Pedido cancelado correctamente',
      pedido: actualizado,
      reembolso: pedido.metodo_pago === 'tarjeta' ? 'simulado' : null,
    });
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
}

// GET /api/pedidos/:id/reorder — Tarea 2A.1
// Revalida cada producto del pedido original contra el catálogo ACTUAL
// (precio vigente, disponibilidad y stock real) para que el frontend pueda
// rellenar el carrito. No crea un pedido nuevo ni reserva nada aquí:
// solo informa qué se puede volver a pedir y en qué cantidad.
async function reorder(req, res, next) {
  try {
    const { rows: pedidoRows } = await db.query(
      'SELECT id FROM pedidos WHERE id = $1 AND usuario_id = $2',
      [req.params.id, req.user.id]
    );
    if (!pedidoRows[0]) return res.status(404).json({ error: 'Pedido no encontrado' });

    const { rows } = await db.query(
      `SELECT pd.producto_id, pd.cantidad AS cantidad_original,
              p.nombre, p.precio, p.imagen_url, p.disponible, p.stock
       FROM pedido_detalle pd
       JOIN productos p ON p.id = pd.producto_id
       WHERE pd.pedido_id = $1 AND pd.es_canje = false`, // los ítems canjeados con puntos no se reordenan igual
      [req.params.id]
    );

    const items = rows.map((r) => {
      const disponible = r.disponible && r.stock > 0;
      const cantidad = disponible ? Math.min(r.cantidad_original, r.stock) : 0;
      return {
        producto_id: r.producto_id,
        nombre: r.nombre,
        imagen_url: r.imagen_url,
        precio_actual: Number(r.precio),
        cantidad_original: r.cantidad_original,
        cantidad_sugerida: cantidad,
        disponible,
        stock: r.stock,
        nota: !disponible
          ? 'Ya no está disponible'
          : (cantidad < r.cantidad_original ? `Solo quedan ${r.stock} unidades` : null),
      };
    });

    res.json({ pedido_id: Number(req.params.id), items });
  } catch (err) { next(err); }
}

module.exports = { crear, misPedidos, detalleCliente, listarTodos, detalleAdmin, cambiarEstado, reorder, cancelar, cancelarAdmin, revertirPedido };