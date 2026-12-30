const express = require('express');
const router = express.Router();

const PagoController = require('../controllers/pagoController');
const { authenticate } = require('../middleware/authMiddleware');

// Obtener pagos
router.get(
    '/',
    authenticate,
    PagoController.obtenerTodos
);

// Registrar pago
router.post(
    '/',
    authenticate,
    PagoController.registrar
);

module.exports = router;