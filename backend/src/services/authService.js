const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/userModel');
const { HttpError } = require('../http');

function crearSesion(usuario) {
    const token = jwt.sign({ sub: String(usuario.id_usuario) }, process.env.JWT_SECRET, {
        algorithm: 'HS256',
        expiresIn: process.env.JWT_EXPIRES || '1h'
    });
    return { usuario, token };
}

function validarPerfil(data) {
    const nombre = [data.nombre, data.apellido].filter((valor) => typeof valor === 'string')
        .join(' ').trim();
    const correo = typeof data.correo === 'string' ? data.correo.trim().toLowerCase() : '';
    const { telefono = null, direccion = null } = data;
    if (!nombre || nombre.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) ||
        correo.length > 120) {
        throw new HttpError(400, 'Ingresa un nombre y un correo válidos.');
    }
    if ((telefono !== null && (typeof telefono !== 'string' || telefono.length > 20)) ||
        (direccion !== null && (typeof direccion !== 'string' || direccion.length > 200))) {
        throw new HttpError(400, 'Teléfono o dirección inválidos.');
    }
    return { nombre, correo, telefono, direccion };
}

async function crearCuenta(data, rol, estado) {
    const perfil = validarPerfil(data);
    const { password } = data;
    if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
        throw new HttpError(400, 'La contraseña requiere al menos 8 caracteres (máximo 72 bytes).');
    }
    if (await UserModel.buscarPorCorreo(perfil.correo)) {
        throw new HttpError(409, 'El correo ya está registrado.');
    }
    try {
        return await UserModel.crear({ ...perfil, passwordHash: await bcrypt.hash(password, 10), rol, estado });
    } catch (error) {
        if (error.code === '23505') throw new HttpError(409, 'El correo ya está registrado.');
        throw error;
    }
}

async function editarPerfil(usuario, datos) {
    const perfil = validarPerfil(datos);
    const otro = await UserModel.buscarPorCorreo(perfil.correo);
    if (otro && otro.id_usuario !== usuario.id_usuario) throw new HttpError(409, 'El correo ya está registrado.');
    return UserModel.editarPerfil(usuario, perfil);
}

async function crearPersonal(data) {
    if (!['Empleado', 'Administrador'].includes(data.rol) || !['Activo', 'Inactivo'].includes(data.estado)) {
        throw new HttpError(400, 'Rol o estado inválido.');
    }
    return crearCuenta(data, data.rol, data.estado);
}

async function login(correo, password) {
    if (typeof correo !== 'string' || typeof password !== 'string' || !password || Buffer.byteLength(password) > 72) {
        throw new HttpError(401, 'Correo o contraseña incorrectos.');
    }
    const usuario = await UserModel.buscarPorCorreo(correo.trim().toLowerCase());
    if (!usuario || usuario.estado !== 'Activo' || !await bcrypt.compare(password, usuario.password_hash)) {
        throw new HttpError(401, 'Correo o contraseña incorrectos.');
    }
    const { password_hash, ...perfil } = usuario;
    return crearSesion(perfil);
}

module.exports = {
    register: (data) => crearCuenta(data, 'Cliente', 'Activo'),
    login, editarPerfil, crearPersonal, listar: UserModel.listar
};
