const express = require('express');
const cors = require('cors');
require('dotenv').config();

const categoriasRoutes = require('./routes/CategoriasRoutes');
const productosRoutes = require('./routes/Productosroutes');

const app = express();

app.use(express.json());
app.use(cors());

// Rutas de la API
app.use('/api/categorias',categoriasRoutes);
app.use('/api/productos', productosRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});