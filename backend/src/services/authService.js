const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/userModel');

const AuthService = {

    // Registrar usuario
    async register(data) {

        const {
            nombre,
            apellido,
            correo,
            password,
            telefono,
            direccion,
            id_rol
        } = data;

        // Validar campos obligatorios
        if (!nombre || !apellido || !correo || !password || !id_rol) {
            throw new Error('Todos los campos obligatorios deben ser completados.');
        }

        // Verificar si el correo ya existe
        const existe = await UserModel.buscarPorCorreo(correo);

        if (existe) {
            throw new Error('El correo ya está registrado.');
        }

        // Encriptar contraseña
        const passwordHash = await bcrypt.hash(password, 10);

        // Crear usuario
        const usuario = await UserModel.crear({
            nombre,
            apellido,
            correo,
            password: passwordHash,
            telefono,
            direccion,
            id_rol
        });

        // No devolver la contraseña
        delete usuario.password;

        return usuario;
    },

    // Iniciar sesión
    async login(correo, password) {

        if (!correo || !password) {
            throw new Error('Correo y contraseña son obligatorios.');
        }

        const usuario = await UserModel.buscarPorCorreo(correo);

        if (!usuario) {
            throw new Error('Correo o contraseña incorrectos.');
        }

        // Comparar contraseña
        const passwordValido = await bcrypt.compare(
            password,
            usuario.password
        );

        if (!passwordValido) {
            throw new Error('Correo o contraseña incorrectos.');
        }

        // Crear Token
        const token = jwt.sign(
            {
                id_usuario: usuario.id_usuario,
                correo: usuario.correo,
                id_rol: usuario.id_rol,
                rol: usuario.rol
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES
            }
        );

        // Eliminar contraseña antes de enviar
        delete usuario.password;

        return {
            usuario,
            token
        };
    },

    // Perfil del usuario autenticado
    async perfil(idUsuario) {

        const usuario = await UserModel.buscarPorId(idUsuario);

        if (!usuario) {
            throw new Error('Usuario no encontrado.');
        }

        delete usuario.password;

        return usuario;
    }

};

module.exports = AuthService;