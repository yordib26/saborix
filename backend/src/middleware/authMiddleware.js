const jwt = require('jsonwebtoken');
const UserModel = require('../models/userModel');
const { HttpError } = require('../http');

async function authenticate(req, res, next) {
    const token = /^Bearer (\S+)$/i.exec(req.get('authorization') ?? '')?.[1];
    if (!token) throw new HttpError(401, 'Inicia sesión para continuar.');

    let id;
    try {
        id = Number(jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }).sub);
        if (!Number.isInteger(id) || id < 1 || id > 2147483647) throw new Error('Sub inválido');
    } catch {
        throw new HttpError(401, 'La sesión no es válida o ha expirado.');
    }
    const usuario = await UserModel.buscarPorId(id);
    if (!usuario || usuario.estado !== 'Activo' || !['Cliente', 'Empleado', 'Administrador'].includes(usuario.rol)) {
        throw new HttpError(401, 'La sesión no es válida.');
    }
    req.usuario = usuario;
    next();
}

const authorizeRoles = (...roles) => (req, res, next) => {
    if (!roles.includes(req.usuario.rol)) throw new HttpError(403, 'No tienes permisos para realizar esta acción.');
    next();
};

module.exports = { authenticate, authorizeRoles };
