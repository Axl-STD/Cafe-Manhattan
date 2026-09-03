const { verify } = require('../utils/jwt');

// Roles administrativos en orden ascendente de privilegio
const JERARQUIA = ['pedidos', 'repartidor', 'supervisor', 'administrador', 'admin'];

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Token no proporcionado' });
  try {
    req.user = verify(token); // { id, rol, email, permisos }
    next();
  } catch {
    return res.status(401).json({ error: 'Token inválido o expirado' });
  }
}

// Acepta uno o más roles exactos
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.rol)) {
      return res.status(403).json({ error: 'No tienes permisos para esta acción' });
    }
    next();
  };
}

// Verifica que el token incluya un permiso específico
// Los permisos se calculan en authController y se firman en el JWT
function requirePermiso(permiso) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'No autenticado' });
    const rolLower = (req.user.rol || '').toLowerCase();
    if (['administrador', 'admin'].includes(rolLower)) {
      return next();
    }
    const permisos = req.user.permisos || [];
    if (permisos.includes(permiso)) {
      return next();
    }
    if (['ver_pedidos', 'cambiar_estado_pedido'].includes(permiso) && ['pedidos', 'repartidor', 'supervisor'].includes(rolLower)) {
      return next();
    }
    return res.status(403).json({ error: `Permiso requerido: ${permiso}` });
  };
}

// Cualquier rol administrativo (no cliente)
function requireAdmin(req, res, next) {
  const rolLower = (req.user?.rol || '').toLowerCase();
  if (!req.user || !JERARQUIA.map(r => r.toLowerCase()).includes(rolLower)) {
    return res.status(403).json({ error: 'Acceso restringido al panel administrativo' });
  }
  next();
}

// Igual que requireAuth, pero nunca bloquea: si hay token válido lo decodifica
// en req.user, si no hay o es inválido simplemente sigue sin autenticar.
// Usado en rutas públicas que se personalizan opcionalmente (Tarea 2B.1).
function optionalAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (token) {
    try { req.user = verify(token); } catch { /* token inválido: continúa sin usuario */ }
  }
  next();
}

module.exports = { requireAuth, requireRole, requirePermiso, requireAdmin, optionalAuth };