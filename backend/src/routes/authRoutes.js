const express = require('express');
const router = express.Router();

const AuthController = require('../controllers/authController');
const { authenticate, authorizeRoles } = require('../middleware/authMiddleware');

// Registro
router.post('/register', AuthController.register);

// Login
router.post('/login', AuthController.login);

// Perfil
router.get(
    '/profile',
    authenticate,
    AuthController.profile
);
router.put('/profile', authenticate, AuthController.editarPerfil);
router.get('/usuarios', authenticate, authorizeRoles('Administrador'), AuthController.listar);
router.post('/usuarios', authenticate, authorizeRoles('Administrador'), AuthController.crearPersonal);

module.exports = router;
