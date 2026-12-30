const db = require('../config/db');

const MesaModel = {

    // Obtener todas las mesas
    async obtenerTodas() {
        const { rows } = await db.query(
            `
            SELECT *
            FROM mesas
            ORDER BY numero;
            `
        );
        return rows;
    },

    // Obtener mesas disponibles
    async disponibles() {
        const { rows } = await db.query(
            `
            SELECT *
            FROM mesas
            WHERE estado = 'Disponible'
            ORDER BY numero;
            `
        );
        return rows;
    },

    // Obtener una mesa por ID
    async obtenerPorId(id) {

        const { rows } = await db.query(
            `
            SELECT *
            FROM mesas
            WHERE id_mesa = $1;
            `, [id]
        );

        return rows[0];

    },

    // Crear una mesa
    async crearMesa(data) {

        const { rows } = await db.query(
            `
            INSERT INTO mesas
            (
                numero,
                capacidad,
                estado
            )
            VALUES ($1,$2,$3)
            RETURNING *;
            `, [
                data.numero,
                data.capacidad,
                data.estado
            ]
        );

        return rows[0];

    },

    // Actualizar toda la información de una mesa
    async actualizarMesa(id, data) {

        const { rows } = await db.query(
            `
            UPDATE mesas
            SET
                numero = $1,
                capacidad = $2,
                estado = $3
            WHERE id_mesa = $4
            RETURNING *;
            `, [
                data.numero,
                data.capacidad,
                data.estado,
                id
            ]
        );

        return rows[0];

    },

    // Cambiar solamente el estado
    async actualizarEstado(id, estado) {

        const { rows } = await db.query(
            `
            UPDATE mesas
            SET estado = $1
            WHERE id_mesa = $2
            RETURNING *;
            `, [
                estado,
                id
            ]
        );

        return rows[0];

    },

    // Eliminar mesa
    async eliminarMesa(id) {

        await db.query(
            `
            DELETE FROM mesas
            WHERE id_mesa = $1;
            `, [id]
        );

    }

};

module.exports = MesaModel;