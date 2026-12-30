const MesaModel = require('../models/mesaModel');
const db = require('../config/db');
const { HttpError, entero } = require('../http');

function franja(data) {
    const { fecha, hora, hora_fin } = data;
    const patronHora = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
    if (typeof fecha !== 'string' || typeof hora !== 'string' || typeof hora_fin !== 'string' ||
        !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(fecha) || !patronHora.test(hora) ||
        !patronHora.test(hora_fin) || hora >= hora_fin) {
        throw new HttpError(400, 'Indica una fecha y una hora de fin posterior al inicio en el mismo día.');
    }
    const calendario = new Date(`${fecha}T00:00:00Z`);
    if (Number.isNaN(calendario.getTime()) || calendario.toISOString().slice(0, 10) !== fecha) {
        throw new HttpError(400, 'La fecha no es válida.');
    }
    return { fecha, hora, hora_fin, cantidad_personas: entero(data.cantidad_personas, 'Cantidad de personas') };
}

function validarEstado(estado) {
    if (!['Disponible', 'Reservada', 'Ocupada'].includes(estado)) {
        throw new HttpError(400, 'Estado de mesa inválido.');
    }
    return estado;
}

function validarMesa(mesa) {
    const { area } = mesa;
    if (area != null && (typeof area !== 'string' || area.length > 50)) {
        throw new HttpError(400, 'El área no es válida.');
    }
    return {
        numero_mesa: entero(mesa.numero_mesa ?? mesa.numero, 'Número de mesa'),
        capacidad: entero(mesa.capacidad, 'Capacidad'),
        area: area ?? null,
        estado: validarEstado(mesa.estado ?? 'Disponible')
    };
}

function exigirMesa(mesa) {
    if (!mesa) throw new HttpError(404, 'Mesa no encontrada.');
    return mesa;
}

async function actualizar(id, datos) {
    const idMesa = entero(id, 'Mesa');
    return db.enTransaccion(async (conexion) => {
        const actual = exigirMesa(await MesaModel.obtenerPorId(idMesa, conexion, true));
        const mesa = validarMesa({ ...datos, area: datos.area === undefined ? actual.area : datos.area });
        const { rows: [ocupacion] } = await conexion.query(`
            SELECT MAX(cantidad_personas) AS capacidad FROM reservas
            WHERE id_mesa = $1 AND estado = 'Confirmada' AND fecha >= CURRENT_DATE`, [idMesa]);
        if (mesa.capacidad < ocupacion.capacidad) {
            throw new HttpError(409, 'La capacidad no puede ser menor que la de una reserva confirmada.');
        }
        return MesaModel.guardar(mesa, idMesa, conexion);
    });
}

module.exports = {
    franja,
    listar: MesaModel.obtenerTodas,
    disponibles: (datos) => MesaModel.disponibles(franja(datos)),
    buscar: async (id) => exigirMesa(await MesaModel.obtenerPorId(entero(id, 'Mesa'))),
    crear: (datos) => MesaModel.guardar(validarMesa(datos)),
    actualizar,
    estado: async (id, estado) => exigirMesa(await MesaModel.actualizarEstado(entero(id, 'Mesa'), validarEstado(estado))),
    eliminar: async (id) => {
        if (!await MesaModel.eliminarMesa(entero(id, 'Mesa'))) throw new HttpError(404, 'Mesa no encontrada.');
    }
};
