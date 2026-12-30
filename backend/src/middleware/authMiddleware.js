const jwt = require('jsonwebtoken');

const authenticate = (req, res, next) => {

    const authHeader = req.headers.authorization;

    // Verificar si existe el encabezado Authorization
    if (!authHeader) {
        return res.status(401).json({
            success: false,
            message: 'Acceso denegado. Token no proporcionado.'
        });
    }

    // Verificar formato Bearer TOKEN
    if (!authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            success: false,
            message: 'Formato de token inválido.'
        });
    }

    // Extraer token
    const token = authHeader.split(' ')[1];

    try {

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Guardar datos del usuario autenticado
        req.usuario = decoded;

        next();

    } catch (error) {

        return res.status(401).json({
            success: false,
            message: 'Token inválido o expirado.'
        });

    }

};

const authorizeRoles = (...roles) => (req, res, next) => {
    if (!roles.includes(req.usuario.rol)) {
        return res.status(403).json({
            success: false,
            message: 'No tienes permisos para realizar esta acción.'
        });
    }

    next();
};

module.exports = {
    authenticate,
    authorizeRoles
};