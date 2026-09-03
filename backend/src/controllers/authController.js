const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { sign } = require('../utils/jwt');

// Mapa de permisos por rol administrativo
const PERMISOS = {
  cliente:        [],
  pedidos:        ['ver_pedidos', 'cambiar_estado_pedido'],
  supervisor:     ['ver_pedidos', 'cambiar_estado_pedido', 'ver_usuarios', 'ver_productos', 'ver_recompensas', 'ver_promociones'],
  administrador:  ['ver_pedidos', 'cambiar_estado_pedido', 'ver_usuarios', 'gestionar_usuarios',
                   'ver_productos', 'gestionar_productos', 'ver_recompensas', 'gestionar_recompensas',
                   'ver_promociones', 'gestionar_promociones', 'ver_bitacora', 'gestionar_admins'],
};

async function register(req, res, next) {
  try {
    const { nombre, email, password, telefono, direccion } = req.body;
    const existe = await db.query('SELECT id FROM usuarios WHERE email = $1', [email]);
    if (existe.rows.length > 0) return res.status(409).json({ error: 'El correo ya está registrado' });

    const hash = await bcrypt.hash(password, 10);
    const { rows } = await db.query(
      `INSERT INTO usuarios (nombre, email, password_hash, telefono, rol)
       VALUES ($1,$2,$3,$4,'cliente') RETURNING id, nombre, email, rol, puntos, activo`,
      [nombre, email, hash, telefono]
    );
    const usuario = rows[0];
    if (direccion) {
      await db.query(
        'INSERT INTO direcciones (usuario_id, direccion, es_principal) VALUES ($1,$2,true)',
        [usuario.id, direccion]
      );
    }
    const permisos = PERMISOS[usuario.rol] || [];
    const token = sign({ id: usuario.id, rol: usuario.rol, email: usuario.email, permisos });
    res.status(201).json({ token, usuario: { ...usuario, permisos } });
  } catch (err) { next(err); }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password || !String(email).trim() || !String(password).trim()) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    }

    const emailLimpio = String(email).trim().toLowerCase();
    const { rows } = await db.query(
      'SELECT id, nombre, email, telefono, password_hash, rol, puntos, activo FROM usuarios WHERE email = $1',
      [emailLimpio]
    );
    const usuario = rows[0];
    if (!usuario) return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });

    // Cuenta desactivada → rechazar acceso
    if (!usuario.activo) return res.status(403).json({ error: 'Cuenta desactivada. Contacta al administrador.' });

    const ok = await bcrypt.compare(String(password), usuario.password_hash);
    if (!ok) return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });

    const permisos = PERMISOS[usuario.rol] || [];
    const token = sign({ id: usuario.id, rol: usuario.rol, email: usuario.email, permisos });
    delete usuario.password_hash;

    // Bug 0.2: la sesión quedaba incompleta (faltaba teléfono y direcciones),
    // obligando al frontend a hacer una llamada extra tras el login.
    const direcciones = usuario.rol === 'cliente'
      ? (await db.query(
          'SELECT id, direccion, es_principal FROM direcciones WHERE usuario_id = $1 ORDER BY es_principal DESC',
          [usuario.id]
        )).rows
      : [];

    res.json({
      token,
      usuario: {
        ...usuario,
        permisos,
        direcciones,
        // tipo indica si es usuario de portal cliente o del panel admin
        tipo: usuario.rol === 'cliente' ? 'cliente' : 'admin',
      },
    });
  } catch (err) { next(err); }
}

module.exports = { register, login, PERMISOS };