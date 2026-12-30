const db = require('../config/db');
const Pago = require('../models/pagoModel');
const Reserva = require('../models/reservaModel');
const Historial = require('../models/historialModel');
const ReservaService = require('./reservaService');
const { HttpError, entero } = require('../http');

const metodos = ['Efectivo', 'Tarjeta', 'Transferencia'];

async function registrar(datos, usuario) {
    if (process.env.PAGOS_SIMULADOS !== 'true') throw new HttpError(503, 'La simulación de pagos no está habilitada.');
    const id = entero(datos.id_reserva, 'Reserva');
    const metodo = datos.metodo_pago;
    if (!metodos.includes(metodo) || Object.keys(datos).some((campo) => !['id_reserva', 'metodo_pago'].includes(campo))) {
        throw new HttpError(400, 'Envía únicamente la reserva y un método de pago válido.');
    }
    return db.enTransaccion(async (conexion) => {
        const reserva = ReservaService.autorizar(await Reserva.obtenerPorId(id, conexion, true), usuario);
        const pago = await Pago.porReserva(conexion, id);
        if (!pago || !Number.isFinite(Number(pago.monto)) || Number(pago.monto) <= 0) {
            throw new HttpError(409, 'La reserva no tiene un monto válido asignado.');
        }
        if (pago.estado === 'Pagado') {
            if (pago.metodo_pago === metodo) return pago;
            throw new HttpError(409, 'El pago ya se registró con otro método.');
        }
        if (reserva.estado !== 'Confirmada' || pago.estado !== 'Pendiente') {
            throw new HttpError(409, 'El pago requiere una reserva confirmada y un pago pendiente.');
        }
        const confirmado = await Pago.confirmar(conexion, pago.id_pago, metodo);
        await Historial.registrar(conexion, {
            actor: usuario, cliente: reserva.id_cliente, operacion: 'pagar', entidad: 'pago',
            id: pago.id_pago, estado: confirmado.estado, detalle: `Pago simulado de la reserva ${id}.`
        });
        return confirmado;
    });
}

module.exports = { obtenerTodos: (usuario) => Pago.obtenerTodos(ReservaService.idCliente(usuario)), registrar };
