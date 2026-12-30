const db = require('../config/db');

const tablas = { Cliente: 'clientes', Empleado: 'empleados', Administrador: 'administradores' };

const columnas = `
    u.id_usuario, u.correo, u.rol, u.estado, c.id_cliente,
    COALESCE(c.nombre, e.nombre, a.nombre) AS nombre,
    COALESCE(c.telefono, e.telefono, a.telefono) AS telefono,
    COALESCE(c.direccion, e.direccion, a.direccion) AS direccion`;

const perfiles = `
    FROM usuarios u
    LEFT JOIN clientes c ON c.id_usuario = u.id_usuario
    LEFT JOIN empleados e ON e.id_usuario = u.id_usuario
    LEFT JOIN administradores a ON a.id_usuario = u.id_usuario`;

async function buscarPorId(id, conexion = db) {
    const { rows } = await conexion.query(`SELECT ${columnas} ${perfiles} WHERE u.id_usuario = $1`, [id]);
    return rows[0];
}

async function buscarPorCorreo(correo, conexion = db) {
    const { rows } = await conexion.query(`
        SELECT ${columnas}, u.password_hash ${perfiles}
        WHERE LOWER(u.correo) = $1 ORDER BY u.id_usuario LIMIT 1`, [correo]);
    return rows[0];
}

async function crear({ nombre, correo, passwordHash, telefono, direccion, rol, estado }) {
    return db.enTransaccion(async (conexion) => {
        const { rows: [usuario] } = await conexion.query(`
            INSERT INTO usuarios (correo, password_hash, rol, estado)
            VALUES ($1, $2, $3, $4) RETURNING id_usuario`, [correo, passwordHash, rol, estado]);
        await conexion.query(`
            INSERT INTO ${tablas[rol]} (id_usuario, nombre, correo, telefono, direccion)
            VALUES ($1, $2, $3, $4, $5)`, [usuario.id_usuario, nombre, correo, telefono, direccion]);
        return buscarPorId(usuario.id_usuario, conexion);
    });
}

async function editarPerfil(usuario, { nombre, correo, telefono, direccion }) {
    return db.enTransaccion(async (conexion) => {
        await conexion.query('UPDATE usuarios SET correo = $2 WHERE id_usuario = $1', [usuario.id_usuario, correo]);
        await conexion.query(`
            INSERT INTO ${tablas[usuario.rol]} (id_usuario, nombre, correo, telefono, direccion)
            VALUES ($1, $2, $3, $4, $5)
            ON CONFLICT (id_usuario) DO UPDATE SET nombre = EXCLUDED.nombre, correo = EXCLUDED.correo,
                telefono = EXCLUDED.telefono, direccion = EXCLUDED.direccion`,
            [usuario.id_usuario, nombre, correo, telefono, direccion]);
        return buscarPorId(usuario.id_usuario, conexion);
    });
}

async function listar() {
    const { rows } = await db.query(`SELECT ${columnas} ${perfiles} ORDER BY nombre, u.correo`);
    return rows;
}

module.exports = { buscarPorId, buscarPorCorreo, crear, editarPerfil, listar };
