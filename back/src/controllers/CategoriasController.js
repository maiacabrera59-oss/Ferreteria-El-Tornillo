const { getConnection } = require('../config/db');

const ListarCategorias = async (req, res) => {
  try {
    const pool = await getConnection();
    const result = await pool.request().execute('dbo.usp_ListarCategorias');
    res.json(result.recordset);
  } catch (err) {
    // Imprime el error exacto en la terminal de VS Code
    console.error('Error detallado de SQL:', err);
    res.status(500).json({ error: 'Error interno del servidor', detalle: err.message });
  }
};

module.exports = {
  ListarCategorias
};