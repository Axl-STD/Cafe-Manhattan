const router          = require('express').Router();
const { body, param } = require('express-validator');
const checkValidation = require('../utils/validate');
const { requireAuth, requireRole } = require('../middleware/auth');
const upload          = require('../middleware/upload');
const productoCtrl    = require('../controllers/productoController');
const categoriaCtrl   = require('../controllers/categoriaController');
const pedidoCtrl      = require('../controllers/pedidoController');
const recompensaCtrl  = require('../controllers/recompensaController');
const promocionCtrl   = require('../controllers/promocionController');
const adminCtrl       = require('../controllers/adminController');
const uploadCtrl      = require('../controllers/uploadController');

router.use(requireAuth, requireRole('admin'));

// Dashboard
router.get('/dashboard', adminCtrl.dashboard);

// Upload imagen → Cloudinary
router.post('/upload', upload.single('imagen'), uploadCtrl.subirImagen);

// Productos
router.get('/productos',  productoCtrl.listarAdmin);
router.post('/productos', [
  body('nombre').trim().isLength({ min: 1, max: 150 }),
  body('precio').isFloat({ min: 0 }),
  body('stock').optional().isInt({ min: 0 }),
], checkValidation, productoCtrl.crear);
router.put('/productos/:id', productoCtrl.actualizar);
router.delete('/productos/:id', productoCtrl.eliminar);
// Ajuste de inventario (reabastecer / merma)
router.patch('/productos/:id/stock', [
  body('cantidad').isInt().withMessage('cantidad debe ser entero (positivo o negativo)'),
], checkValidation, productoCtrl.ajustarStock);

// Categorías
router.get('/categorias',      categoriaCtrl.listarAdmin);
router.post('/categorias',   [ body('nombre').trim().isLength({ min: 1, max: 100 }) ], checkValidation, categoriaCtrl.crear);
router.put('/categorias/:id',  categoriaCtrl.actualizar);

// Pedidos
router.get('/pedidos',               pedidoCtrl.listarTodos);
router.get('/pedidos/:id',           pedidoCtrl.detalleAdmin);
router.put('/pedidos/:id/estado', [
  body('estado').isIn(['Pendiente','En preparación','En camino','Entregado','Cancelado']),
], checkValidation, pedidoCtrl.cambiarEstado);

// Recompensas
router.get('/recompensas',  recompensaCtrl.listarAdmin);
router.post('/recompensas', [
  body('producto_id').isInt({ min: 1 }).withMessage('producto_id inválido'),
  body('puntos_requeridos').isInt({ min: 1 }).withMessage('puntos_requeridos debe ser entero positivo'),
  body('limite_diario').optional({ nullable: true }).isInt({ min: 1 }),
  body('limite_diario_cliente').optional({ nullable: true }).isInt({ min: 1 }),
  body('limite_mensual_cliente').optional({ nullable: true }).isInt({ min: 1 }),
], checkValidation, recompensaCtrl.crear);
router.put('/recompensas/:id', [
  body('puntos_requeridos').optional().isInt({ min: 1 }),
  body('es_activo').optional().isBoolean(),
  body('limite_diario').optional({ nullable: true }).isInt({ min: 1 }),
  body('limite_diario_cliente').optional({ nullable: true }).isInt({ min: 1 }),
  body('limite_mensual_cliente').optional({ nullable: true }).isInt({ min: 1 }),
], checkValidation, recompensaCtrl.actualizar);
router.delete('/recompensas/:id', recompensaCtrl.eliminar);

// Promociones
router.get('/promociones',  promocionCtrl.listarAdmin);
router.post('/promociones', [
  body('nombre').trim().isLength({ min: 1, max: 150 }),
  body('descuento_porcentaje').isFloat({ min: 0, max: 100 }),
  body('fecha_inicio').isDate(),
  body('fecha_fin').isDate(),
], checkValidation, promocionCtrl.crear);
router.put('/promociones/:id', promocionCtrl.actualizar);

// Usuarios
router.get('/usuarios',            adminCtrl.listarUsuarios);
router.get('/usuarios/:id',        adminCtrl.detalleUsuario);
router.put('/usuarios/:id/estado', [
  body('activo').isBoolean().withMessage('activo debe ser true o false'),
], checkValidation, adminCtrl.cambiarEstadoUsuario);

// Bitácora
router.get('/bitacora', adminCtrl.bitacora);

module.exports = router;