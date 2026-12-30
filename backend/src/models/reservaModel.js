const db = require('../config/db');

const vista = `
    SELECT r.*, r.fecha::text AS fecha, c.nombre AS cliente, c.correo, m.numero_mesa
    FROM reservas r
    JOIN clientes c USING (id_cliente)
    JOIN mesas m USING (id_mesa)`;

async function obtenerTodas(idCliente, conexion = db) {
    const { rows } = await conexion.query(`
        ${vista} WHERE ($1::integer IS NULL OR r.id_cliente = $1)
        ORDER BY r.fecha DESC, r.hora, r.id_reserva`, [idCliente]);
    return rows;
}

async function obtenerPorId(id, conexion = db, bloquear = false) {
    const { rows } = await conexion.query(`
        ${vista} WHERE r.id_reserva = $1 ${bloquear ? 'FOR UPDATE OF r' : ''}`, [id]);
    return rows[0];
}

async function porSolicitud(idCliente, clave, conexion) {
    const { rows } = await conexion.query(`
        ${vista} WHERE r.id_cliente = $1 AND r.clave_solicitud = $2`, [idCliente, clave]);
    return rows[0];
}

async function clienteActivo(usuario, correo, conexion) {
    const { rows } = await conexion.query(`
        SELECT c.id_cliente FROM clientes c JOIN usuarios u USING (id_usuario)
        WHERE u.estado = 'Activo' AND
            (($1::integer IS NOT NULL AND c.id_cliente = $1)
              OR ($2::text IS NOT NULL AND LOWER(u.correo) = $2))
        ORDER BY c.id_cliente LIMIT 1 FOR UPDATE OF c`, [usuario, correo]);
    return rows[0]?.id_cliente;
}

async function crear(reserva, conexion) {
    const { rows } = await conexion.query(`
        INSERT INTO reservas (id_cliente, id_mesa, fecha, hora, hora_fin, cantidad_personas, estado, observacion, clave_solicitud)
        VALUES ($1, $2, $3, $4, $5, $6, 'Pendiente', $7, $8) RETURNING id_reserva`,
        [reserva.id_cliente, reserva.id_mesa, reserva.fecha, reserva.hora, reserva.hora_fin,
            reserva.cantidad_personas, reserva.observacion, reserva.clave_solicitud]);
    return obtenerPorId(rows[0].id_reserva, conexion);
}

async function actualizar(id, reserva, conexion) {
    await conexion.query(`
        UPDATE reservas SET id_mesa = $2, fecha = $3, hora = $4, hora_fin = $5,
            cantidad_personas = $6, observacion = $7 WHERE id_reserva = $1`,
        [id, reserva.id_mesa, reserva.fecha, reserva.hora, reserva.hora_fin, reserva.cantidad_personas, reserva.observacion]);
    return obtenerPorId(id, conexion);
}

async function estado(id, nuevoEstado, conexion) {
    await conexion.query('UPDATE reservas SET estado = $2 WHERE id_reserva = $1', [id, nuevoEstado]);
    return obtenerPorId(id, conexion);
}

module.exports = { obtenerTodas, obtenerPorId, porSolicitud, clienteActivo, crear, actualizar, estado };
