require('dotenv').config({ quiet: true });
const express = require('express');
const cors = require('cors');
const db = require('./config/db');
const { HttpError } = require('./http');
const { authenticate, authorizeRoles } = require('./middleware/authMiddleware');
const historial = require('./models/historialModel');

const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL }));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/reservas', require('./routes/reservaRoutes'));
app.use('/api/mesas', require('./routes/mesaRoutes'));
app.use('/api/pagos', require('./routes/pagoRoutes'));
app.use('/api/productos', require('./routes/menuRoutes'));
app.get('/api/historial', authenticate, authorizeRoles('Administrador'), async (req, res) => {
    res.json({ success: true, data: await historial.listar() });
});

app.get('/', async (req, res) => {
    await db.query('SELECT 1');
    res.json({ success: true, message: 'API REST SABORIX funcionando correctamente.' });
});
app.use((req, res) => res.status(404).json({ success: false, message: 'Ruta no encontrada.' }));
app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    let status = 500;
    let message = 'No se pudo completar la operación.';
    if (error instanceof HttpError) {
        ({ status, message } = error);
        if (status === 429) res.set('Retry-After', String(error.reintentarEn));
    } else if (['23503', '23505'].includes(error.code)) {
        status = 409;
        message = 'El registro está duplicado o vinculado a otros datos.';
    } else if (['22P02', '22003', '23514'].includes(error.code) || error.type === 'entity.parse.failed') {
        status = 400;
        message = 'Datos inválidos.';
    } else {
        console.error('Error de la API:', error.code || error.name);
    }
    res.status(status).json({ success: false, message });
});

async function iniciar() {
    if (!process.env.JWT_SECRET) throw new Error('Falta JWT_SECRET.');
    await db.query('SELECT 1 FROM auth_sesiones LIMIT 1');
    await db.query('SELECT 1 FROM auth_intentos LIMIT 1');
    const port = Number(process.env.PORT) || 3000;
    const host = process.env.HOST || '127.0.0.1';
    return app.listen(port, host, () => console.log(`SABORIX API en http://${host}:${port} (PostgreSQL conectado)`));
}

if (require.main === module) {
    iniciar().catch((error) => {
        console.error('No se pudo iniciar SABORIX:', error.code || error.message);
        process.exitCode = 1;
    });
}

module.exports = app;
