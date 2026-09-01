const rateLimit = require('express-rate-limit');

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000, // Aumentado para desarrollo
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Demasiadas solicitudes, intenta más tarde' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Bug 0.1: un login exitoso no debe consumir el límite;
  // solo los intentos fallidos cuentan (protección real contra fuerza bruta
  // sin bloquear ciclos legítimos de login/logout repetidos).
  message: { error: 'Demasiados intentos, intenta más tarde' },
});

module.exports = { generalLimiter, authLimiter };