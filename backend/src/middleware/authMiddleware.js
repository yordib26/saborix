const jwt = require('jsonwebtoken');
const UserModel = require('../models/userModel');
const Sesion = require('../models/sesionModel');
const { HttpError } = require('../http');

async function authenticate(req, res, next) {
    const token = /^Bearer (\S+)$/i.exec(req.get('authorization') ?? '')?.[1];
    if (!token) throw new HttpError(401, 'Inicia sesión para continuar.');

    let id, sid;
    try {
        const claims = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
        id = Number(claims.sub);
        sid = claims.sid;
        if (!Number.isInteger(id) || id < 1 || id > 2147483647) throw new Error('Sub inválido');
        if (typeof sid !== 'string' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(sid)) {
            throw new Error('Sesión inválida');
        }
    } catch {
        throw new HttpError(401, 'La sesión no es válida o ha expirado.');
    }
    const usuario = await UserModel.buscarPorId(id);
    if (!usuario || usuario.estado !== 'Activo' || !['Cliente', 'Empleado', 'Administrador'].includes(usuario.rol) ||
        !await Sesion.activa(sid, id, usuario.rol)) {
        throw new HttpError(401, 'La sesión no es válida.');
    }
    req.usuario = usuario;
    req.sesionId = sid;
    next();
}

const authorizeRoles = (...roles) => (req, res, next) => {
    if (!roles.includes(req.usuario.rol)) throw new HttpError(403, 'No tienes permisos para realizar esta acción.');
    next();
};

module.exports = { authenticate, authorizeRoles };
