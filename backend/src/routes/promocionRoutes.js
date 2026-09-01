const router = require('express').Router();
const { optionalAuth } = require('../middleware/auth');
router.get('/', optionalAuth, require('../controllers/promocionController').listarVigentes);
module.exports = router;