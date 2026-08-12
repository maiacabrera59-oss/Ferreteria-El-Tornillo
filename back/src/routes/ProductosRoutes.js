const { Router } = require('express');
const {
  listarProductos,
  productosAReponer,
  crearProducto,
  ajustarStock
} = require('../controllers/ProductosController');

const router = Router();

router.get('/', listarProductos);
router.get('/a-reponer', productosAReponer);
router.post('/', crearProducto);
router.post('/ajuste-stock', ajustarStock);

module.exports = router;