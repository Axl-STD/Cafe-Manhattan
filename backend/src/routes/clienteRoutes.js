const router = require('express').Router();
const { body } = require('express-validator');
const checkValidation = require('../utils/validate');
const { requireAuth } = require('../middleware/auth');
const ctrl = require('../controllers/clienteController');

router.use(requireAuth);
router.get('/perfil', ctrl.perfil);
router.put('/perfil', ctrl.actualizarPerfil);

router.post('/direcciones', [
  body('direccion').trim().isLength({ min: 5, max: 255 }),
], checkValidation, ctrl.agregarDireccion);

module.exports = router;