const router = require('express').Router();
router.get('/', require('../controllers/categoriaController').listarPublico);
module.exports = router;
