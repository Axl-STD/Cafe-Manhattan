const router = require('express').Router();
const { body } = require('express-validator');
const checkValidation = require('../utils/validate');
const { authLimiter } = require('../middleware/rateLimiter');
const ctrl = require('../controllers/authController');

router.post('/register', authLimiter, [
  body('nombre').trim().isLength({ min: 2, max: 150 }),
  body('email').isEmail().normalizeEmail(),
  body('password').isStrongPassword({ minLength: 8, minLowercase: 1, minUppercase: 1, minNumbers: 1 }),
  body('telefono').optional().isString().isLength({ max: 30 }),
  body('direccion').optional().isString().isLength({ max: 255 }),
], checkValidation, ctrl.register);

router.post('/login', authLimiter, [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
], checkValidation, ctrl.login);

module.exports = router;

