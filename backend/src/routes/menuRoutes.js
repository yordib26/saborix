const express = require('express');
const router = express.Router();

const MenuController = require('../controllers/menuController');
const { authenticate } = require('../middleware/authMiddleware');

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
    MenuController.crear
);

// Actualizar producto
router.put(
    '/:id',
    authenticate,
    MenuController.actualizar
);

// Eliminar producto
router.delete(
    '/:id',
    authenticate,
    MenuController.eliminar
);

module.exports = router;