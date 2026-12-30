const db = require('../config/db');

const UserModel = {

    async crear(usuario) {
        const query = `
            INSERT INTO usuarios
            (nombre, apellido, correo, password, telefono, direccion, id_rol)
            VALUES ($1,$2,$3,$4,$5,$6,$7)
            RETURNING *;
        `;

        const values = [
            usuario.nombre,
            usuario.apellido,
            usuario.correo,
            usuario.password,
            usuario.telefono,
            usuario.direccion,
            usuario.id_rol
        ];

        const { rows } = await db.query(query, values);
        return rows[0];
    },

    async obtenerTodos() {
        const query = `
            SELECT u.*, r.nombre AS rol
            FROM usuarios u
            INNER JOIN roles r
            ON u.id_rol = r.id_rol
            ORDER BY id_usuario;
        `;

        const { rows } = await db.query(query);
        return rows;
    },

    async buscarPorCorreo(correo) {
        const query = `
            SELECT u.*, r.nombre AS rol
            FROM usuarios u
            INNER JOIN roles r
            ON u.id_rol = r.id_rol
            WHERE u.correo=$1;
        `;

        const { rows } = await db.query(query, [correo]);

        return rows[0];
    },

    async buscarPorId(id) {

        const query = `
            SELECT u.*,r.nombre AS rol
            FROM usuarios u
            INNER JOIN roles r
            ON u.id_rol=r.id_rol
            WHERE id_usuario=$1;
        `;

        const { rows } = await db.query(query,[id]);

        return rows[0];
    }

};

module.exports = UserModel;