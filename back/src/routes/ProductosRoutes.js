const { Router } = require('express');

const {
    listarProductos,
    productosAReponer,
    crearProducto,
    ajustarStock,
    buscarProductos,
    listarMovimientos,
    valorTotalStock
} = require('../controllers/ProductosController');


const router = Router();

router.get('/', listarProductos);

router.get('/buscar', buscarProductos);

router.get('/movimientos', listarMovimientos);

router.get('/a-reponer', productosAReponer);

router.post('/', crearProducto);

router.post('/ajuste-stock', ajustarStock);

router.get('/valor-total', valorTotalStock);

module.exports = router;