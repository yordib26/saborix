const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { createHmac, randomBytes, randomUUID } = require('node:crypto');
const db = require('../config/db');
const UserModel = require('../models/userModel');
const Sesion = require('../models/sesionModel');
const { HttpError } = require('../http');

const duracionSesion = 15 * 60;
const maxFallos = 5;
const hashFicticio = bcrypt.hashSync(randomBytes(24), 10);

async function crearSesion(usuario, conexion) {
    const id = randomUUID();
    const iat = Math.floor(Date.now() / 1000);
    const expiraEn = new Date((iat + duracionSesion) * 1000);
    const token = jwt.sign({ sub: String(usuario.id_usuario), sid: id, iat }, process.env.JWT_SECRET, {
        algorithm: 'HS256',
        expiresIn: duracionSesion
    });
    await Sesion.crear(id, usuario, expiraEn, conexion);
    return { usuario, token, expira_en: expiraEn.toISOString() };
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

async function login(correo, password, origen) {
    const cuenta = typeof correo === 'string' ? correo.trim().toLowerCase() : '';
    const errorAcceso = () => new HttpError(401, 'Correo o contraseña incorrectos.');
    if (cuenta.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cuenta)) throw errorAcceso();

    const clave = createHmac('sha256', process.env.JWT_SECRET)
        .update(JSON.stringify(['saborix-intentos', cuenta, origen])).digest('hex');
    const resultado = await db.enTransaccion(async (conexion) => {
        const intentos = await Sesion.consultarIntentos(clave, conexion);
        if (!intentos.vencida && intentos.fallos >= maxFallos) return { espera: intentos.espera };

        const usuario = await UserModel.buscarPorCorreo(cuenta, conexion);
        const passwordValida = typeof password === 'string' && password.length > 0 && Buffer.byteLength(password) <= 72;
        const coincide = passwordValida && await bcrypt.compare(password, usuario?.password_hash || hashFicticio);
        if (!coincide || usuario?.estado !== 'Activo') {
            await Sesion.registrarFallo(clave, conexion);
            return {};
        }
        const { password_hash, ...perfil } = usuario;
        await Sesion.reiniciarIntentos(clave, conexion);
        return { sesion: await crearSesion(perfil, conexion) };
    });
    if (resultado.espera) {
        const error = new HttpError(429, 'Demasiados intentos. Intenta de nuevo más tarde.');
        error.reintentarEn = resultado.espera;
        throw error;
    }
    if (!resultado.sesion) throw errorAcceso();
    return resultado.sesion;
}

module.exports = {
    register: (data) => crearCuenta(data, 'Cliente', 'Activo'),
    login, editarPerfil, crearPersonal, listar: UserModel.listar, revocarSesion: Sesion.revocar
};
