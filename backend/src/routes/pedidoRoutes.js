const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const ctrl = require('../controllers/pedidoController');

router.use(requireAuth);
router.post('/', ctrl.crear);
router.get('/', ctrl.misPedidos);
router.get('/:id', ctrl.detalleCliente);
router.get('/:id/reorder', ctrl.reorder); // Tarea 2A.1
router.post('/:id/reorder', ctrl.reorder);
router.post('/:id/cancel', ctrl.cancelar); // Tarea 2E.1/2E.2

module.exports = router;