const router        = require('express').Router();
const { requireAuth, requireAdmin, requirePermiso } = require('../middleware/auth');
const upload        = require('../middleware/upload');
const productoCtrl  = require('../controllers/productoController');
const categoriaCtrl = require('../controllers/categoriaController');
const pedidoCtrl    = require('../controllers/pedidoController');
const recompensaCtrl= require('../controllers/recompensaController');
const promocionCtrl = require('../controllers/promocionController');
const adminCtrl     = require('../controllers/adminController');
const uploadCtrl    = require('../controllers/uploadController');
const envioCtrl      = require('../controllers/envioController');
const ubicacionCtrl   = require('../controllers/ubicacionController');

// Todas las rutas admin requieren autenticación + ser admin (cualquier rol admin)
router.use(requireAuth, requireAdmin);

// Dashboard — todos los roles admin pueden verlo
router.get('/dashboard', adminCtrl.dashboard);

// Upload imagen → Cloudinary
router.post('/upload', upload.single('imagen'), uploadCtrl.subirImagen);

// ── Productos ─────────────────────────────────────────────────────────────────
router.get('/productos',               requirePermiso('ver_productos'),       productoCtrl.listarAdmin);
router.post('/productos',              requirePermiso('gestionar_productos'),  productoCtrl.crear);
router.put('/productos/:id',           requirePermiso('gestionar_productos'),  productoCtrl.actualizar);
router.delete('/productos/:id',        requirePermiso('gestionar_productos'),  productoCtrl.eliminar);
router.patch('/productos/:id/stock',   requirePermiso('gestionar_productos'),  productoCtrl.ajustarStock);

// ── Categorías ────────────────────────────────────────────────────────────────
router.get('/categorias',              requirePermiso('ver_productos'),        categoriaCtrl.listarAdmin);
router.post('/categorias',             requirePermiso('gestionar_productos'),   categoriaCtrl.crear);
router.put('/categorias/:id',          requirePermiso('gestionar_productos'),   categoriaCtrl.actualizar);

// ── Pedidos ───────────────────────────────────────────────────────────────────
router.get('/pedidos',                 requirePermiso('ver_pedidos'),          pedidoCtrl.listarTodos);
router.get('/pedidos/:id',             requirePermiso('ver_pedidos'),          pedidoCtrl.detalleAdmin);
router.put('/pedidos/:id/estado',      requirePermiso('cambiar_estado_pedido'),pedidoCtrl.cambiarEstado);
router.post('/pedidos/:id/cancelar',   requirePermiso('cambiar_estado_pedido'),pedidoCtrl.cancelarAdmin); // Tarea 3A.1

// ── Recompensas ───────────────────────────────────────────────────────────────
router.get('/recompensas',             requirePermiso('ver_recompensas'),      recompensaCtrl.listarAdmin);
router.post('/recompensas',            requirePermiso('gestionar_recompensas'),recompensaCtrl.crear);
router.put('/recompensas/:id',         requirePermiso('gestionar_recompensas'),recompensaCtrl.actualizar);
router.delete('/recompensas/:id',      requirePermiso('gestionar_recompensas'),recompensaCtrl.eliminar);

// ── Promociones ───────────────────────────────────────────────────────────────
router.get('/promociones',             requirePermiso('ver_promociones'),      promocionCtrl.listarAdmin);
router.post('/promociones',            requirePermiso('gestionar_promociones'),promocionCtrl.crear);
router.put('/promociones/:id',         requirePermiso('gestionar_promociones'),promocionCtrl.actualizar);

// ── Clientes (usuarios del portal) ───────────────────────────────────────────
router.get('/usuarios',                requirePermiso('ver_usuarios'),         adminCtrl.listarUsuarios);
router.get('/usuarios/:id',            requirePermiso('ver_usuarios'),         adminCtrl.detalleUsuario);
router.put('/usuarios/:id/estado',     requirePermiso('gestionar_usuarios'),   adminCtrl.cambiarEstadoUsuario);

// ── Usuarios administrativos (solo Administrador) ─────────────────────────────
router.get('/admins',                  requirePermiso('gestionar_admins'),     adminCtrl.listarAdmins);
router.post('/admins',                 requirePermiso('gestionar_admins'),     adminCtrl.crearAdmin);
router.put('/admins/:id',              requirePermiso('gestionar_admins'),     adminCtrl.editarAdmin);
router.patch('/admins/:id/password',   requirePermiso('gestionar_admins'),     adminCtrl.cambiarPasswordAdmin);
router.patch('/admins/:id/estado',     requirePermiso('gestionar_admins'),     adminCtrl.cambiarEstadoAdmin);

// ── Envío (Tarea 1.1/1.2) ────────────────────────────────────────────────────
router.get('/envio-tarifas',           requirePermiso('gestionar_productos'),  envioCtrl.listarAdmin);
router.post('/envio-tarifas',          requirePermiso('gestionar_productos'),  envioCtrl.crear);
router.put('/envio-tarifas/:id',       requirePermiso('gestionar_productos'),  envioCtrl.actualizar);

// ── Zonas de entrega (Tarea 2D.1) ────────────────────────────────────────────
router.get('/zonas-entrega',           requirePermiso('gestionar_productos'),  ubicacionCtrl.listarZonas);
router.post('/zonas-entrega',          requirePermiso('gestionar_productos'),  ubicacionCtrl.crearZona);
router.put('/zonas-entrega/:id',       requirePermiso('gestionar_productos'),  ubicacionCtrl.actualizarZona);

// ── Bitácora ──────────────────────────────────────────────────────────────────
router.get('/bitacora',                requirePermiso('ver_bitacora'),         adminCtrl.bitacora);

module.exports = router;