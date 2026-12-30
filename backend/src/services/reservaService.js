const db = require('../config/db');
const Reserva = require('../models/reservaModel');
const Mesa = require('../models/mesaModel');
const Pago = require('../models/pagoModel');
const Historial = require('../models/historialModel');
const { franja } = require('./mesaService');
const { HttpError, entero, esPersonal } = require('../http');

const tarifaPorPersona = 8; // Tarifa de demostración ya aplicada en la interfaz.
const activos = ['Pendiente', 'Confirmada'];

function idCliente(usuario) {
    if (esPersonal(usuario)) return null;
    if (!usuario.id_cliente) throw new HttpError(403, 'La cuenta no tiene un perfil de cliente.');
    return usuario.id_cliente;
}

function autorizar(reserva, usuario) {
    if (!reserva) throw new HttpError(404, 'Reserva no encontrada.');
    const propietario = idCliente(usuario);
    if (propietario !== null && propietario !== reserva.id_cliente) {
        throw new HttpError(403, 'No tienes acceso a esta reserva.');
    }
    return reserva;
}

function validar(data) {
    const observacion = data.observacion ?? null;
    if (observacion !== null && (typeof observacion !== 'string' || observacion.length > 1000)) {
        throw new HttpError(400, 'Observación inválida.');
    }
    return { ...franja(data), id_mesa: entero(data.id_mesa, 'Mesa'), observacion };
}

async function comprobarMesa(reserva, conexion, excluir = null) {
    // Todas las confirmaciones y cambios de franja pasan por el mismo bloqueo de la mesa destino.
    if (!await Mesa.obtenerPorId(reserva.id_mesa, conexion, true)) throw new HttpError(404, 'Mesa no encontrada.');
    if (!(await Mesa.disponibles(reserva, reserva.id_mesa, excluir, conexion)).length) {
        throw new HttpError(409, 'La mesa no está disponible para ese intervalo o no tiene capacidad suficiente.');
    }
}

function auditar(conexion, usuario, reserva, operacion, detalle) {
    return Historial.registrar(conexion, {
        actor: usuario, cliente: reserva.id_cliente, entidad: 'reserva', id: reserva.id_reserva,
        operacion, detalle, estado: reserva.estado
    });
}

async function crear(data, usuario, clave) {
    if (data.estado !== undefined) throw new HttpError(400, 'El estado inicial se asigna en el servidor.');
    const reserva = validar(data);
    if (clave !== undefined && !/^[a-zA-Z0-9._-]{1,100}$/.test(clave)) {
        throw new HttpError(400, 'Clave de solicitud inválida.');
    }
    const propietario = idCliente(usuario);
    const correo = typeof data.correo_cliente === 'string' ? data.correo_cliente.trim().toLowerCase() : null;
    if (propietario === null && !correo) throw new HttpError(400, 'Indica el correo de un cliente registrado.');

    return db.enTransaccion(async (conexion) => {
        const cliente = await Reserva.clienteActivo(propietario, propietario === null ? correo : null, conexion);
        if (!cliente) throw new HttpError(404, 'No se encontró un cliente activo con esos datos.');
        if (clave) {
            const existente = await Reserva.porSolicitud(cliente, clave, conexion);
            if (existente) return { reserva: existente, creada: false };
        }
        await comprobarMesa(reserva, conexion);
        const nueva = await Reserva.crear({ ...reserva, id_cliente: cliente, clave_solicitud: clave }, conexion);
        await Pago.preparar(conexion, nueva.id_reserva, nueva.cantidad_personas * tarifaPorPersona);
        await auditar(conexion, usuario, nueva, 'crear', 'Reserva registrada y pendiente de confirmación.');
        return { reserva: nueva, creada: true };
    });
}

async function actualizar(id, data, usuario) {
    if (data.estado !== undefined) throw new HttpError(400, 'Utiliza las acciones de cambio de estado.');
    const cambios = validar(data);
    return db.enTransaccion(async (conexion) => {
        const actual = autorizar(await Reserva.obtenerPorId(entero(id, 'Reserva'), conexion, true), usuario);
        if (!activos.includes(actual.estado)) throw new HttpError(409, 'La reserva ya está cerrada.');
        await comprobarMesa(cambios, conexion, actual.id_reserva);
        if (cambios.cantidad_personas !== actual.cantidad_personas) {
            await Pago.preparar(conexion, actual.id_reserva, cambios.cantidad_personas * tarifaPorPersona);
        }
        const modificada = await Reserva.actualizar(actual.id_reserva, cambios, conexion);
        await auditar(conexion, usuario, modificada, 'modificar', 'Se modificaron los datos de la reserva.');
        return modificada;
    });
}

const transiciones = {
    confirmar: { desde: ['Pendiente'], hasta: 'Confirmada', soloPersonal: true },
    cancelar: { desde: activos, hasta: 'Cancelada', soloPersonal: false },
    finalizar: { desde: ['Confirmada'], hasta: 'Finalizada', soloPersonal: true }
};

async function transicion(id, accion, usuario) {
    const regla = transiciones[accion];
    if (regla.soloPersonal && !esPersonal(usuario)) throw new HttpError(403, 'Esta acción requiere personal autorizado.');
    return db.enTransaccion(async (conexion) => {
        const actual = autorizar(await Reserva.obtenerPorId(entero(id, 'Reserva'), conexion, true), usuario);
        if (!regla.desde.includes(actual.estado)) throw new HttpError(409, 'La transición no está permitida.');
        if (accion === 'confirmar') {
            const intervalo = franja({ ...actual, hora: actual.hora.slice(0, 5), hora_fin: actual.hora_fin?.slice(0, 5) });
            await comprobarMesa({ ...intervalo, id_mesa: actual.id_mesa }, conexion, actual.id_reserva);
        }
        const modificada = await Reserva.estado(actual.id_reserva, regla.hasta, conexion);
        await auditar(conexion, usuario, modificada, accion, `Reserva: ${actual.estado} → ${modificada.estado}.`);
        return modificada;
    });
}

module.exports = {
    crear, actualizar, transicion, autorizar, idCliente,
    obtenerTodas: (usuario) => Reserva.obtenerTodas(idCliente(usuario)),
    obtenerPorId: async (id, usuario) => autorizar(await Reserva.obtenerPorId(entero(id, 'Reserva')), usuario)
};
