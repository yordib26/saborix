const db = require('../config/db');

async function registrar(conexion, { actor, cliente, operacion, entidad, id, detalle, estado }) {
    await conexion.query(`
        INSERT INTO historial (actor_id, id_cliente, operacion, entidad, entidad_id, detalle, estado, resultado)
        VALUES ($1, $2, $3, $4, $5, $6, $7, 'Exitoso')`,
        [actor.id_usuario, cliente, operacion, entidad, id, detalle, estado]);
}

async function listar() {
    const { rows } = await db.query(`
        SELECT h.*, c.nombre AS cliente, u.correo AS actor
        FROM historial h LEFT JOIN clientes c USING (id_cliente)
        LEFT JOIN usuarios u ON u.id_usuario = h.actor_id
        ORDER BY h.fecha DESC, h.id_historial DESC`);
    return rows;
}

module.exports = { registrar, listar };
