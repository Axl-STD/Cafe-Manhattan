const router = require('express').Router();
const { body } = require('express-validator');
const checkValidation = require('../utils/validate');
const { requireAuth } = require('../middleware/auth');
const ctrl = require('../controllers/clienteController');

router.use(requireAuth);
router.get('/perfil', ctrl.perfil);
router.patch('/perfil', [
  body('email').optional().isEmail().normalizeEmail(),
  body('telefono').optional().isString().isLength({ max: 30 }),
], checkValidation, ctrl.actualizarPerfil); // Tarea 2C.1
router.get('/puntos', ctrl.puntos);
router.post('/direcciones', [
  body('direccion').trim().isLength({ min: 5, max: 255 }),
], checkValidation, ctrl.agregarDireccion);
router.put('/direcciones/:id', [
  body('direccion').optional().trim().isLength({ min: 5, max: 255 }),
], checkValidation, ctrl.actualizarDireccion); // Tarea 2C.2
router.delete('/direcciones/:id', ctrl.eliminarDireccion); // Tarea 2C.2

module.exports = router;