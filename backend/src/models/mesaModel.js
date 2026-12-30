const db = require('../config/db');

async function obtenerTodas() {
    const { rows } = await db.query('SELECT * FROM mesas ORDER BY numero_mesa');
    return rows;
}

async function obtenerPorId(id, conexion = db, bloquear = false) {
    const { rows } = await conexion.query(
        `SELECT * FROM mesas WHERE id_mesa = $1 ${bloquear ? 'FOR UPDATE' : ''}`, [id]);
    return rows[0];
}

// Se ofrece la misma regla de ocupación para la búsqueda y la confirmación.
const sinConflicto = `
    NOT EXISTS (
        SELECT 1 FROM reservas r
        WHERE r.id_mesa = m.id_mesa AND r.fecha = $1::date AND r.estado = 'Confirmada'
          AND r.id_reserva IS DISTINCT FROM $5::integer
          AND (r.hora_fin IS NULL OR (r.hora < $3::time AND r.hora_fin > $2::time))
    )`;

async function disponibles({ fecha, hora, hora_fin, cantidad_personas }, idMesa = null, excluir = null, conexion = db) {
    const { rows } = await conexion.query(`
        SELECT m.* FROM mesas m
        WHERE m.estado = 'Disponible' AND m.capacidad >= $4
          AND ($6::integer IS NULL OR m.id_mesa = $6) AND ${sinConflicto}
        ORDER BY m.numero_mesa`, [fecha, hora, hora_fin, cantidad_personas, excluir, idMesa]);
    return rows;
}

async function guardar(mesa, id = null, conexion = db) {
    const valores = [mesa.numero_mesa, mesa.capacidad, mesa.area, mesa.estado];
    const { rows } = id === null
        ? await conexion.query('INSERT INTO mesas (numero_mesa, capacidad, area, estado) VALUES ($1, $2, $3, $4) RETURNING *', valores)
        : await conexion.query('UPDATE mesas SET numero_mesa = $1, capacidad = $2, area = $3, estado = $4 WHERE id_mesa = $5 RETURNING *', [...valores, id]);
    return rows[0];
}

async function actualizarEstado(id, estado) {
    const { rows } = await db.query('UPDATE mesas SET estado = $2 WHERE id_mesa = $1 RETURNING *', [id, estado]);
    return rows[0];
}

async function eliminarMesa(id) {
    const { rowCount } = await db.query('DELETE FROM mesas WHERE id_mesa = $1', [id]);
    return rowCount > 0;
}

module.exports = { obtenerTodas, obtenerPorId, disponibles, guardar, actualizarEstado, eliminarMesa };
