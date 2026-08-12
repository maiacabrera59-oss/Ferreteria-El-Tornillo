const { Router } = require('express');
const { ListarCategorias } = require('../controllers/CategoriasController');

const router = Router();

router.get('/', ListarCategorias);

module.exports = router;