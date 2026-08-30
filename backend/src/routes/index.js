const router = require('express').Router();

router.use('/auth',       require('./authRoutes'));
router.use('/productos',  require('./productoRoutes'));
router.use('/categorias', require('./categoriaRoutes'));
router.use('/recompensas',require('./recompensaRoutes'));
router.use('/promociones',require('./promocionRoutes'));
router.use('/cliente',    require('./clienteRoutes'));
router.use('/pedidos',    require('./pedidoRoutes'));
router.use('/pagos',      require('./pagoRoutes'));
router.use('/reservas',   require('./reservaRoutes'));   // ← nuevo
router.use('/envio',      require('./envioRoutes'));     // ← Tarea 1.2
router.use('/admin',      require('./adminRoutes'));

module.exports = router;