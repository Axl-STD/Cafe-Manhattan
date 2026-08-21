const db = require('../config/db');

function httpErr(status, msg) {
  return Object.assign(new Error(msg), { status });
}

/**
 * POST /api/recompensas/:id/canjear
 * Header requerido: Idempotency-Key: <uuid-único-por-intento>
 *
 * Flujo atómico (todo o nada):
 *  1. Validar recompensa activa
 *  2. Validar producto disponible con stock > 0
 *  3. Validar puntos suficientes del cliente
 *  4. Validar cupo diario de la recompensa (limite_diario)
 *  5. Validar límite diario por cliente (limite_diario_cliente)
 *  6. Validar límite mensual por cliente (limite_mensual_cliente)
 *  7. Descontar stock atómicamente (WHERE stock > 0 previene race condition)
 *  8. Crear el pedido + pedido_detalle (es_canje = true, precio Q0.01) para que
 *     el canje aparezca en el historial normal de "mis pedidos" del cliente
 *  9. Insertar canje_recompensas con snapshot histórico, ya vinculado al pedido
 * 10. Insertar transaccion_puntos (ledger)
 * 11. Descontar puntos del usuario (nunca queda negativo)
 * 12. COMMIT
 */
async function canjear(req, res, next) {
  const idempotencyKey = req.headers['idempotency-key'];
  if (!idempotencyKey) {
    return res.status(400).json({ error: 'Header Idempotency-Key requerido' });
  }

  const recompensaId = Number(req.params.id);
  const clienteId    = req.user.id;
  const client       = await db.pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Recompensa activa (FOR UPDATE: bloquea la fila durante la transacción)
    const { rows: rRows } = await client.query(
      'SELECT * FROM recompensas WHERE id = $1 AND es_activo = true FOR UPDATE',
      [recompensaId]
    );
    if (!rRows[0]) throw httpErr(404, 'Recompensa no encontrada o inactiva');
    const recompensa = rRows[0];

    // 2. Producto disponible con stock
    const { rows: pRows } = await client.query(
      'SELECT * FROM productos WHERE id = $1 AND disponible = true FOR UPDATE',
      [recompensa.producto_id]
    );
    if (!pRows[0])       throw httpErr(400, 'El producto de esta recompensa no está disponible');
    if (pRows[0].stock <= 0) throw httpErr(400, 'Producto agotado');
    const producto = pRows[0];

    // 3. Puntos del cliente (FOR UPDATE: previene que dos canjes simultáneos usen los mismos puntos)
    const { rows: uRows } = await client.query(
      'SELECT puntos FROM usuarios WHERE id = $1 FOR UPDATE',
      [clienteId]
    );
    const puntosActuales = uRows[0]?.puntos ?? 0;
    if (puntosActuales < recompensa.puntos_requeridos) {
      throw httpErr(400, `Puntos insuficientes. Tienes ${puntosActuales}, necesitas ${recompensa.puntos_requeridos}`);
    }

    // 4. Cupo diario global de la recompensa
    if (recompensa.limite_diario !== null) {
      const { rows } = await client.query(
        `SELECT COUNT(*) FROM canje_recompensas
         WHERE recompensa_id = $1 AND created_at::date = CURRENT_DATE`,
        [recompensaId]
      );
      if (Number(rows[0].count) >= recompensa.limite_diario) {
        throw httpErr(400, 'Cupo diario de esta recompensa agotado');
      }
    }

    // 5. Límite diario por cliente
    if (recompensa.limite_diario_cliente !== null) {
      const { rows } = await client.query(
        `SELECT COUNT(*) FROM canje_recompensas
         WHERE recompensa_id = $1 AND cliente_id = $2 AND created_at::date = CURRENT_DATE`,
        [recompensaId, clienteId]
      );
      if (Number(rows[0].count) >= recompensa.limite_diario_cliente) {
        throw httpErr(400, 'Alcanzaste tu límite diario para esta recompensa');
      }
    }

    // 6. Límite mensual por cliente
    if (recompensa.limite_mensual_cliente !== null) {
      const { rows } = await client.query(
        `SELECT COUNT(*) FROM canje_recompensas
         WHERE recompensa_id = $1 AND cliente_id = $2
           AND date_trunc('month', created_at) = date_trunc('month', CURRENT_DATE)`,
        [recompensaId, clienteId]
      );
      if (Number(rows[0].count) >= recompensa.limite_mensual_cliente) {
        throw httpErr(400, 'Alcanzaste tu límite mensual para esta recompensa');
      }
    }

    // 7. Descontar stock atómicamente (la condición stock > 0 en WHERE es la guardia final
    //    contra race conditions cuando dos clientes canjean la última unidad al mismo tiempo)
    const { rows: stockRows } = await client.query(
      'UPDATE productos SET stock = stock - 1 WHERE id = $1 AND stock > 0 RETURNING stock',
      [producto.id]
    );
    if (!stockRows[0]) throw httpErr(400, 'Producto agotado (sin stock disponible)');

    // 8. Crear el pedido "contenedor" para que el canje sea visible en el historial normal.
    //    subtotal/total = Q0.01 (precio de canje), sin costo de envío ni puntos ganados.
    const { rows: pedidoRows } = await client.query(
      `INSERT INTO pedidos
         (usuario_id, direccion_id, subtotal, descuento, total, metodo_pago, estado, puntos_canjeados, puntos_ganados)
       VALUES ($1, NULL, 0.01, 0, 0.01, 'canje_recompensa', 'Pendiente', $2, 0)
       RETURNING id`,
      [clienteId, recompensa.puntos_requeridos]
    );
    const pedidoId = pedidoRows[0].id;

    // El ítem del pedido queda marcado es_canje = true, con el precio especial de Q0.01,
    // sin tocar productos.precio (el catálogo conserva su precio real).
    await client.query(
      `INSERT INTO pedido_detalle (pedido_id, producto_id, cantidad, precio_unitario, es_canje)
       VALUES ($1, $2, 1, 0.01, true)`,
      [pedidoId, producto.id]
    );

    // 9. Registrar el canje (snapshot histórico: precio y puntos al momento del canje),
    //    ya vinculado al pedido recién creado.
    const { rows: canjeRows } = await client.query(
      `INSERT INTO canje_recompensas
         (recompensa_id, producto_id, cliente_id, pedido_id, puntos_gastados,
          precio_original_producto, precio_de_canje, clave_idempotencia)
       VALUES ($1, $2, $3, $4, $5, $6, 0.01, $7)
       RETURNING *`,
      [recompensa.id, producto.id, clienteId, pedidoId,
       recompensa.puntos_requeridos, producto.precio, idempotencyKey]
    );
    const canje = canjeRows[0];

    // 10. Ledger: registrar el movimiento de puntos
    await client.query(
      `INSERT INTO transaccion_puntos
         (cliente_id, tipo, puntos, referencia_tipo, referencia_id)
       VALUES ($1, 'Canjear', $2, 'REWARD_REDEMPTION', $3)`,
      [clienteId, -recompensa.puntos_requeridos, canje.id]
    );

    // 11. Descontar puntos del usuario (el saldo nunca queda negativo: ya validamos arriba)
    const { rows: updUser } = await client.query(
      'UPDATE usuarios SET puntos = puntos - $1 WHERE id = $2 RETURNING puntos',
      [recompensa.puntos_requeridos, clienteId]
    );

    await client.query('COMMIT');

    res.status(201).json({
      mensaje: 'Canje realizado correctamente',
      canje: {
        id: canje.id,
        pedido_id: pedidoId,
        producto: { id: producto.id, nombre: producto.nombre },
        puntos_gastados: canje.puntos_gastados,
        precio_de_canje: canje.precio_de_canje,
        precio_original_producto: canje.precio_original_producto,
      },
      puntos_restantes: updUser[0].puntos,
    });

  } catch (err) {
    await client.query('ROLLBACK');

    // Idempotencia: si la clave ya existía, el canje ya fue procesado → devolver el resultado original
    if (err.code === '23505' && String(err.constraint || '').includes('clave_idempotencia')) {
      try {
        const { rows } = await db.query(
          `SELECT cr.*, p.nombre AS nombre_producto
           FROM canje_recompensas cr
           JOIN productos p ON p.id = cr.producto_id
           WHERE cr.clave_idempotencia = $1`,
          [idempotencyKey]
        );
        return res.status(200).json({
          mensaje: 'Este canje ya había sido procesado anteriormente',
          canje: rows[0],
        });
      } catch (e2) { return next(e2); }
    }

    next(err);
  } finally {
    client.release();
  }
}

// GET /api/recompensas/mis-canjes — historial del cliente autenticado
async function misCanjes(req, res, next) {
  try {
    const { rows } = await db.query(
      `SELECT cr.id, cr.pedido_id, cr.puntos_gastados, cr.precio_de_canje,
              cr.precio_original_producto, cr.created_at,
              p.nombre AS producto, p.imagen_url
       FROM canje_recompensas cr
       JOIN productos p ON p.id = cr.producto_id
       WHERE cr.cliente_id = $1
       ORDER BY cr.created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) { next(err); }
}

module.exports = { canjear, misCanjes };