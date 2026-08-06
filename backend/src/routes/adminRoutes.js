const router = require('express').Router();
const { requireAuth, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');
const productoCtrl = require('../controllers/productoController');
const categoriaCtrl = require('../controllers/categoriaController');
const pedidoCtrl = require('../controllers/pedidoController');
const recompensaCtrl = require('../controllers/recompensaController');
const promocionCtrl = require('../controllers/promocionController');
const adminCtrl = require('../controllers/adminController');
const uploadCtrl = require('../controllers/uploadController');

router.use(requireAuth, requireRole('admin'));

router.get('/dashboard', adminCtrl.dashboard);

router.post('/upload', upload.single('imagen'), uploadCtrl.subirImagen);

router.get('/productos', productoCtrl.listarAdmin);
router.post('/productos', productoCtrl.crear);
router.put('/productos/:id', productoCtrl.actualizar);
router.delete('/productos/:id', productoCtrl.eliminar);

router.get('/categorias', categoriaCtrl.listarAdmin);
router.post('/categorias', categoriaCtrl.crear);
router.put('/categorias/:id', categoriaCtrl.actualizar);

router.get('/pedidos', pedidoCtrl.listarTodos);
router.get('/pedidos/:id', pedidoCtrl.detalleAdmin);
router.put('/pedidos/:id/estado', pedidoCtrl.cambiarEstado);

router.post('/recompensas', recompensaCtrl.crear);
router.get('/recompensas', recompensaCtrl.listarAdmin);
router.put('/recompensas/:id', recompensaCtrl.actualizar);
router.delete('/recompensas/:id', recompensaCtrl.eliminar);

router.get('/promociones', promocionCtrl.listarAdmin);
router.post('/promociones', promocionCtrl.crear);
router.put('/promociones/:id', promocionCtrl.actualizar);

router.get('/usuarios', adminCtrl.listarUsuarios);
router.get('/usuarios/:id', adminCtrl.detalleUsuario);
router.put('/usuarios/:id/estado', adminCtrl.cambiarEstadoUsuario);

router.get('/promociones', promocionCtrl.listarAdmin);
router.get('/recompensas', recompensaCtrl.listarAdmin);

router.get('/bitacora', adminCtrl.bitacora);

module.exports = router;