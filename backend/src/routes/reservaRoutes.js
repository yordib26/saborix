const express = require('express');
const router = express.Router();

const ReservaController = require('../controllers/reservaController');
const { authenticate } = require('../middleware/authMiddleware');

// Obtener todas
router.get(
    '/',
    authenticate,
    ReservaController.obtenerTodas
);

// Obtener por ID
router.get(
    '/:id',
    authenticate,
    ReservaController.obtenerPorId
);

// Crear
router.post(
    '/',
    authenticate,
    ReservaController.crear
);

// Actualizar
router.put(
    '/:id',
    authenticate,
    ReservaController.actualizar
);

// Cancelar
router.put(
    '/cancelar/:id',
    authenticate,
    ReservaController.cancelar
);

// Finalizar
router.put(
    '/finalizar/:id',
    authenticate,
    ReservaController.finalizar
);

// Eliminar
router.delete(
    '/:id',
    authenticate,
    ReservaController.eliminar
);

module.exports = router;