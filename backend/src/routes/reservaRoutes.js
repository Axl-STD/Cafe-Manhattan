const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const ctrl = require('../controllers/reservaController');

router.use(requireAuth);

router.get('/',                    ctrl.misReservas);
router.post('/',                   ctrl.reservar);
router.delete('/',                 ctrl.liberarTodas);          // vaciar carrito
router.delete('/:producto_id',     ctrl.liberar);               // quitar un producto

module.exports = router;
