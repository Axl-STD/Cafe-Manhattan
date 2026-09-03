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
router.put('/perfil', ctrl.actualizarPerfil); // Alias para PUT /perfil
router.patch('/perfil/password', ctrl.cambiarPassword);
router.put('/perfil/password', ctrl.cambiarPassword);
router.post('/cambiar-password', ctrl.cambiarPassword);
router.get('/puntos', ctrl.puntos);

// Direcciones con aliases (/direcciones y /addresses)
router.post('/direcciones', [
  body('direccion').trim().isLength({ min: 3, max: 255 }),
], checkValidation, ctrl.agregarDireccion);
router.post('/addresses', [
  body('direccion').trim().isLength({ min: 3, max: 255 }),
], checkValidation, ctrl.agregarDireccion);
router.put('/direcciones/:id', [
  body('direccion').optional().trim().isLength({ min: 5, max: 255 }),
], checkValidation, ctrl.actualizarDireccion); // Tarea 2C.2
router.delete('/direcciones/:id', ctrl.eliminarDireccion); // Tarea 2C.2

router.put('/direcciones/:id', ctrl.actualizarDireccion);
router.put('/addresses/:id', ctrl.actualizarDireccion);

router.delete('/direcciones/:id', ctrl.eliminarDireccion);
router.delete('/addresses/:id', ctrl.eliminarDireccion);

module.exports = router;