const ReservaModel = require('../models/reservaModel');
const MesaModel = require('../models/mesaModel');

const ReservaService = {

    // Obtener todas las reservas
    async obtenerTodas() {

        return await ReservaModel.obtenerTodas();

    },

    // Obtener una reserva por ID
    async obtenerPorId(id) {

        const reserva = await ReservaModel.obtenerPorId(id);

        if (!reserva) {
            throw new Error('Reserva no encontrada.');
        }

        return reserva;

    },

    // Crear una reserva
    async crear(data) {

        const {
            id_usuario,
            id_mesa,
            fecha,
            hora,
            cantidad_personas,
            observacion
        } = data;

        // Validaciones
        if (
            !id_usuario ||
            !id_mesa ||
            !fecha ||
            !hora ||
            !cantidad_personas
        ) {
            throw new Error('Todos los campos obligatorios deben ser completados.');
        }

        if (cantidad_personas <= 0) {
            throw new Error('La cantidad de personas debe ser mayor que cero.');
        }

        // Verificar que la mesa exista
        const mesa = await MesaModel.obtenerPorId(id_mesa);

        if (!mesa) {
            throw new Error('La mesa no existe.');
        }

        // Verificar disponibilidad
        if (mesa.estado !== 'Disponible') {
            throw new Error('La mesa no está disponible.');
        }

        // Crear reserva
        const reserva = await ReservaModel.crear({
            id_usuario,
            id_mesa,
            fecha,
            hora,
            cantidad_personas,
            observacion
        });

        // Cambiar estado de la mesa
        await MesaModel.actualizarEstado(id_mesa, 'Reservada');

        return reserva;

    },

    // Actualizar reserva
    async actualizar(id, data) {

        const reserva = await ReservaModel.obtenerPorId(id);

        if (!reserva) {
            throw new Error('Reserva no encontrada.');
        }

        const mesa = await MesaModel.obtenerPorId(data.id_mesa);

        if (!mesa) {
            throw new Error('La mesa no existe.');
        }

        if (
            mesa.estado !== 'Disponible' &&
            mesa.id_mesa !== reserva.id_mesa
        ) {
            throw new Error('La mesa seleccionada no está disponible.');
        }

        const reservaActualizada = await ReservaModel.actualizar(id, data);

        // Si cambió la mesa, liberar la anterior y reservar la nueva
        if (reserva.id_mesa !== data.id_mesa) {

            await MesaModel.actualizarEstado(
                reserva.id_mesa,
                'Disponible'
            );

            await MesaModel.actualizarEstado(
                data.id_mesa,
                'Reservada'
            );

        }

        return reservaActualizada;

    },

    // Cancelar reserva
    async cancelar(id) {

        const reserva = await ReservaModel.obtenerPorId(id);

        if (!reserva) {
            throw new Error('Reserva no encontrada.');
        }

        const reservaCancelada = await ReservaModel.actualizar(id, {
            id_mesa: reserva.id_mesa,
            fecha: reserva.fecha,
            hora: reserva.hora,
            cantidad_personas: reserva.cantidad_personas,
            estado: 'Cancelada',
            observacion: reserva.observacion
        });

        // Liberar la mesa
        await MesaModel.actualizarEstado(
            reserva.id_mesa,
            'Disponible'
        );

        return reservaCancelada;

    },

    // Finalizar reserva
    async finalizar(id) {

        const reserva = await ReservaModel.obtenerPorId(id);

        if (!reserva) {
            throw new Error('Reserva no encontrada.');
        }

        const reservaFinalizada = await ReservaModel.actualizar(id, {
            id_mesa: reserva.id_mesa,
            fecha: reserva.fecha,
            hora: reserva.hora,
            cantidad_personas: reserva.cantidad_personas,
            estado: 'Finalizada',
            observacion: reserva.observacion
        });

        // Liberar la mesa
        await MesaModel.actualizarEstado(
            reserva.id_mesa,
            'Disponible'
        );

        return reservaFinalizada;

    },

    // Eliminar reserva
    async eliminar(id) {

        const reserva = await ReservaModel.obtenerPorId(id);

        if (!reserva) {
            throw new Error('Reserva no encontrada.');
        }

        // Liberar mesa antes de eliminar
        await MesaModel.actualizarEstado(
            reserva.id_mesa,
            'Disponible'
        );

        await ReservaModel.eliminar(id);

        return {
            mensaje: 'Reserva eliminada correctamente.'
        };

    }

};

module.exports = ReservaService;