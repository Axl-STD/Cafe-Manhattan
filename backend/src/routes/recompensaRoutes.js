const router = require('express').Router();
router.get('/', require('../controllers/recompensaController').listarPublico);
module.exports = router;
