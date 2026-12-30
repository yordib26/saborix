const express = require('express');
const router = express.Router();

const AuthController = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');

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

module.exports = router;