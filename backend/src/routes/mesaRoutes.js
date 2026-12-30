const express = require('express');
const router = express.Router();

const mesaController = require('../controllers/mesaController');
const {
    authenticate,
    authorizeRoles
} = require('../middleware/authMiddleware');

// =======================================
// Obtener todas las mesas
// =======================================
router.get(
    '/',
    authenticate,
    mesaController.obtenerTodas
);

// =======================================
// Obtener mesas disponibles
// =======================================
router.get(
    '/disponibles',
    authenticate,
    mesaController.disponibles
);

// =======================================
// Obtener una mesa por ID
// =======================================
router.get(
    '/:id',
    authenticate,
    mesaController.obtenerUna
);

// =======================================
// Crear una mesa
// Solo Administrador
// =======================================
router.post(
    '/',
    authenticate,
    authorizeRoles('Administrador'),
    mesaController.crear
);

// =======================================
// Actualizar una mesa
// Solo Administrador
// =======================================
router.put(
    '/:id',
    authenticate,
    authorizeRoles('Administrador'),
    mesaController.actualizar
);

// =======================================
// Cambiar estado
// Administrador y Empleado
// =======================================
router.put(
    '/:id/estado',
    authenticate,
    authorizeRoles('Administrador', 'Empleado'),
    mesaController.cambiarEstado
);

// =======================================
// Eliminar mesa
// Solo Administrador
// =======================================
router.delete(
    '/:id',
    authenticate,
    authorizeRoles('Administrador'),
    mesaController.eliminar
);

module.exports = router;