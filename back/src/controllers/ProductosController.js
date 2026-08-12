const { sql, getConnection } = require('../config/db');

// =====================================================
// MANEJO DE ERRORES
// =====================================================

const handleSpError = (err, res) => {

    if (err.number >= 50000 || err.class >= 11) {
        return res.status(400).json({
            error: err.message
        });
    }

    console.error(err);

    return res.status(500).json({
        error: 'Error interno del servidor'
    });
};


// =====================================================
// LISTAR PRODUCTOS
// =====================================================

const listarProductos = async (req, res) => {

    try {

        const pool = await getConnection();

        const result = await pool
            .request()
            .execute('dbo.usp_ListarProductos');

        res.json(result.recordset);

    } catch (err) {

        handleSpError(err, res);

    }
};


// =====================================================
// PRODUCTOS A REPONER
// =====================================================

const productosAReponer = async (req, res) => {

    try {

        const pool = await getConnection();

        const result = await pool
            .request()
            .execute('dbo.usp_ProductosAReponer');

        res.json(result.recordset);

    } catch (err) {

        handleSpError(err, res);

    }
};


// =====================================================
// CREAR PRODUCTO
// =====================================================

const crearProducto = async (req, res) => {

    const {
        nombre,
        idCategoria,
        precio,
        stockActual,
        stockMinimo
    } = req.body;

    try {

        const pool = await getConnection();

        await pool
            .request()
            .input('Nombre', sql.NVarChar(100), nombre)
            .input('IdCategoria', sql.Int, idCategoria)
            .input('Precio', sql.Decimal(10, 2), precio)
            .input('StockActual', sql.Int, stockActual)
            .input('StockMinimo', sql.Int, stockMinimo)
            .execute('dbo.usp_CrearProducto');

        res.status(201).json({
            mensaje: 'Producto creado correctamente'
        });

    } catch (err) {

        handleSpError(err, res);

    }
};


// =====================================================
// AJUSTAR STOCK
// =====================================================

const ajustarStock = async (req, res) => {

    const {
        idProducto,
        cantidad
    } = req.body;

    try {

        const pool = await getConnection();

        await pool
            .request()
            .input('IdProducto', sql.Int, idProducto)
            .input('Cantidad', sql.Int, cantidad)
            .execute('dbo.usp_AjustarStock');

        res.json({
            mensaje: 'Stock actualizado correctamente'
        });

    } catch (err) {

        handleSpError(err, res);

    }
};


// =====================================================
// BUSCAR PRODUCTOS
// =====================================================

const buscarProductos = async (req, res) => {

    try {

        const texto = req.query.texto || '';

        const pool = await getConnection();

        const resultado = await pool
            .request()
            .input(
                'Texto',
                sql.NVarChar(100),
                texto
            )
            .execute('dbo.usp_BuscarProductos');

        res.json(resultado.recordset);

    } catch (err) {

        handleSpError(err, res);

    }
};


// =====================================================
// EXPORTAR
// =====================================================

module.exports = {
    listarProductos,
    productosAReponer,
    crearProducto,
    ajustarStock,
    buscarProductos
};