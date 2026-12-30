const AuthService = require('../services/authService');

const AuthController = {

    // Registrar usuario
    async register(req, res) {
        try {

            const usuario = await AuthService.register(req.body);

            return res.status(201).json({
                success: true,
                message: 'Usuario registrado correctamente.',
                data: usuario
            });

        } catch (error) {

            return res.status(400).json({
                success: false,
                message: error.message
            });

        }
    },

    // Iniciar sesión
    async login(req, res) {
        try {

            const { correo, password } = req.body;

            const resultado = await AuthService.login(
                correo,
                password
            );

            return res.status(200).json({
                success: true,
                message: 'Inicio de sesión exitoso.',
                usuario: resultado.usuario,
                token: resultado.token
            });

        } catch (error) {

            return res.status(401).json({
                success: false,
                message: error.message
            });

        }
    },

    // Obtener perfil del usuario autenticado
    async profile(req, res) {
        try {

            const usuario = await AuthService.perfil(
                req.usuario.id_usuario
            );

            return res.status(200).json({
                success: true,
                data: usuario
            });

        } catch (error) {

            return res.status(404).json({
                success: false,
                message: error.message
            });

        }
    }

};

module.exports = AuthController;