const db = require('../config/db');

const ReservaModel = {

    async crear(reserva) {

        const query = `
            INSERT INTO reservas
            (id_usuario,id_mesa,fecha,hora,cantidad_personas,observacion)
            VALUES($1,$2,$3,$4,$5,$6)
            RETURNING *;
        `;

        const values = [
            reserva.id_usuario,
            reserva.id_mesa,
            reserva.fecha,
            reserva.hora, --
            reserva.cantidad_personas,
            reserva.observacion
        ];

        const { rows } = await db.query(query, values);

        return rows[0];
    },

    async obtenerTodas() {

        const query = `
            SELECT
            r.*,
            u.nombre,
            u.apellido,
            m.numero
            FROM reservas r
            INNER JOIN usuarios u
            ON r.id_usuario=u.id_usuario
            INNER JOIN mesas m
            ON r.id_mesa=m.id_mesa
            ORDER BY r.fecha DESC;
        `;

        const { rows } = await db.query(query);

        return rows;
    },

    async obtenerPorId(id) {

        const query = `
        SELECT *
        FROM reservas
        WHERE id_reserva=$1;
        `;

        const { rows } = await db.query(query, [id]);

        return rows[0];

    },

    async actualizar(id, reserva) {

        const query = `
        UPDATE reservas
        SET
        id_mesa=$1,
        fecha=$2,
        hora=$3,
        cantidad_personas=$4,
        estado=$5,
        observacion=$6
        WHERE id_reserva=$7
        RETURNING *;
        `;

        const values = [
            reserva.id_mesa,
            reserva.fecha,
            reserva.hora,
            reserva.cantidad_personas,
            reserva.estado,
            reserva.observacion,
            id
        ];

        const { rows } = await db.query(query, values);

        return rows[0];

    },

    async eliminar(id) {

        await db.query(
            "DELETE FROM reservas WHERE id_reserva=$1", [id]
        );

    }

};

module.exports = ReservaModel;