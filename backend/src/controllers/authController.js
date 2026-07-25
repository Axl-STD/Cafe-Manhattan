const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { sign } = require('../utils/jwt');

async function register(req, res, next) {
  try {
    const { nombre, email, password, telefono, direccion } = req.body;
    const existe = await db.query('SELECT id FROM usuarios WHERE email = $1', [email]);
    if (existe.rows.length > 0) {
      return res.status(409).json({ error: 'El correo ya está registrado' });
    }
    const hash = await bcrypt.hash(password, 12);
    const { rows } = await db.query(
      `INSERT INTO usuarios (nombre, email, password_hash, telefono, rol)
       VALUES ($1,$2,$3,$4,'cliente') RETURNING id, nombre, email, rol`,
      [nombre, email, hash, telefono]
    );
    const usuario = rows[0];
    if (direccion) {
      await db.query(
        'INSERT INTO direcciones (usuario_id, direccion, es_principal) VALUES ($1,$2,true)',
        [usuario.id, direccion]
      );
    }
    const token = sign({ id: usuario.id, rol: usuario.rol, email: usuario.email });
    res.status(201).json({ token, usuario });
  } catch (err) { next(err); }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const { rows } = await db.query(
      'SELECT id, nombre, email, password_hash, rol, activo FROM usuarios WHERE email = $1',
      [email]
    );
    const usuario = rows[0];
    if (!usuario) return res.status(401).json({ error: 'Credenciales inválidas' });
    if (!usuario.activo) return res.status(403).json({ error: 'Cuenta bloqueada, contacta al administrador' });

    const ok = await bcrypt.compare(password, usuario.password_hash);
    if (!ok) return res.status(401).json({ error: 'Credenciales inválidas' });

    const token = sign({ id: usuario.id, rol: usuario.rol, email: usuario.email });
    delete usuario.password_hash;
    res.json({ token, usuario });
  } catch (err) { next(err); }
}

module.exports = { register, login };
