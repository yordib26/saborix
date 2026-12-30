const express = require('express');
const router = express.Router();

const MenuController = require('../controllers/menuController');
const { authenticate, authorizeRoles } = require('../middleware/authMiddleware');

// Obtener productos
router.get(
    '/',
    authenticate,
    MenuController.obtenerTodos
);

// Obtener por ID
router.get(
    '/:id',
    authenticate,
    MenuController.obtenerPorId
);

// Crear producto
router.post(
    '/',
    authenticate,
    authorizeRoles('Administrador'),
    MenuController.crear
);

// Actualizar producto
router.put(
    '/:id',
    authenticate,
    authorizeRoles('Administrador'),
    MenuController.actualizar
);

// Eliminar producto
router.delete(
    '/:id',
    authenticate,
    authorizeRoles('Administrador'),
    MenuController.eliminar
);

module.exports = router;
