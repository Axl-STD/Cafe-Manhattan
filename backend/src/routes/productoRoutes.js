const router = require('express').Router();
router.get('/', require('../controllers/productoController').listarPublico);
router.get('/:id', require('../controllers/productoController').detallePublico);
module.exports = router;
