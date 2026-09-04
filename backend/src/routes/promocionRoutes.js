const router = require('express').Router();
const { optionalAuth } = require('../middleware/auth');
const controller = require('../controllers/promocionController');

router.get('/', optionalAuth, controller.listarVigentes);
router.get('/validar/:id', optionalAuth, controller.validarUso);

module.exports = router;