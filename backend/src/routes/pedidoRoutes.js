const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const ctrl = require('../controllers/pedidoController');

router.use(requireAuth);
router.post('/', ctrl.crear);
router.get('/', ctrl.misPedidos);
router.get('/:id', ctrl.detalleCliente);

module.exports = router;