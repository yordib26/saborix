const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Conexión a la base de datos
require('./config/db');

// Rutas
const authRoutes = require('./routes/authRoutes');
const reservaRoutes = require('./routes/reservaRoutes');
const mesaRoutes = require('./routes/mesaRoutes');

// Descomenta cuando existan
// const menuRoutes = require('./routes/menuRoutes');
// const pagoRoutes = require('./routes/pagoRoutes');

const app = express();

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API
app.use('/api/auth', authRoutes);
app.use('/api/reservas', reservaRoutes);
app.use('/api/mesas', mesaRoutes);

// Descomenta cuando existan
// app.use('/api/productos', menuRoutes);
// app.use('/api/pagos', pagoRoutes);

// Ruta principal
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'API REST SABORIX funcionando correctamente.'
    });
});

// Ruta no encontrada
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Ruta no encontrada.'
    });
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`🚀 Servidor iniciado en http://localhost:${PORT}`);
});