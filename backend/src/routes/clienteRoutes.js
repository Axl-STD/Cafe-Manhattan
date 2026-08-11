const router = require('express').Router();
const { body } = require('express-validator');
const checkValidation = require('../utils/validate');
const { requireAuth } = require('../middleware/auth');
const ctrl = require('../controllers/clienteController');

router.use(requireAuth);
router.get('/perfil', ctrl.perfil);
router.get('/puntos', ctrl.puntos);
router.post('/direcciones', [
  body('direccion').trim().isLength({ min: 5, max: 255 }),
], checkValidation, ctrl.agregarDireccion);

router.put('/perfil', [
  body('telefono').optional().isString().isLength({ max: 30 }),
], checkValidation, ctrl.actualizarPerfil);

module.exports = router;
