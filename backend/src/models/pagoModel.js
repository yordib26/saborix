const db = require('../config/db');
const { HttpError } = require('../http');

async function preparar(conexion, idReserva, monto) {
    const { rowCount } = await conexion.query(`
        INSERT INTO pagos (id_reserva, monto, estado, simulado)
        VALUES ($1, $2, 'Pendiente', true)
        ON CONFLICT (id_reserva) DO UPDATE SET monto = EXCLUDED.monto
        WHERE pagos.estado = 'Pendiente'`, [idReserva, monto]);
    if (!rowCount) throw new HttpError(409, 'No se puede cambiar el monto de un pago que ya se procesó.');
}

async function porReserva(conexion, idReserva) {
    const { rows } = await conexion.query('SELECT * FROM pagos WHERE id_reserva = $1', [idReserva]);
    return rows[0];
}

async function confirmar(conexion, idPago, metodo) {
    const { rows } = await conexion.query(`
        UPDATE pagos SET metodo_pago = $2, estado = 'Pagado', fecha_pago = CURRENT_TIMESTAMP, simulado = true
        WHERE id_pago = $1 RETURNING *`, [idPago, metodo]);
    return rows[0];
}

async function obtenerTodos(idCliente) {
    const { rows } = await db.query(`
        SELECT p.*, r.estado AS estado_reserva, c.nombre AS cliente
        FROM pagos p JOIN reservas r USING (id_reserva) JOIN clientes c USING (id_cliente)
        WHERE ($1::integer IS NULL OR r.id_cliente = $1)
        ORDER BY p.id_pago DESC`, [idCliente]);
    return rows;
}

module.exports = { preparar, porReserva, confirmar, obtenerTodos };
