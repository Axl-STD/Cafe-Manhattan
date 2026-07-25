const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
router.post('/simular', requireAuth, require('../controllers/pagoController').simular);
module.exports = router;
