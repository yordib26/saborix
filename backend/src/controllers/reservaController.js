const ReservaService = require('../services/reservaService');

const ReservaController = {

    // Obtener todas las reservas
    async obtenerTodas(req, res) {
        try {

            const reservas = await ReservaService.obtenerTodas();

            return res.status(200).json({
                success: true,
                data: reservas
            });

        } catch (error) {

            return res.status(500).json({
                success: false,
                message: error.message
            });

        }
    },

    // Obtener una reserva por ID
    async obtenerPorId(req, res) {
        try {

            const { id } = req.params;

            const reserva = await ReservaService.obtenerPorId(id);

            return res.status(200).json({
                success: true,
                data: reserva
            });

        } catch (error) {

            return res.status(404).json({
                success: false,
                message: error.message
            });

        }
    },

    // Crear una reserva
    async crear(req, res) {
        try {
            const reserva = await ReservaService.crear(req.body);

            return res.status(201).json({
                success: true,
                message: 'Reserva creada correctamente.',
                data: reserva
            });

        } catch (error) {

            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
    },

    // Actualizar reserva
    async actualizar(req, res) {
        try {

            const { id } = req.params;

            const reserva = await ReservaService.actualizar(
                id,
                req.body
            );
            return res.status(200).json({
                success: true,
                message: 'Reserva actualizada correctamente.',
                data: reserva
            });

        } catch (error) {

            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
    },

    // Cancelar reserva
    async cancelar(req, res) {
        try {

            const { id } = req.params;

            const reserva = await ReservaService.cancelar(id);

            return res.status(200).json({
                success: true,
                message: 'Reserva cancelada correctamente.',
                data: reserva
            });

        } catch (error) {

            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
    },

    // Finalizar reserva
    async finalizar(req, res) {
        try {

            const { id } = req.params;

            const reserva = await ReservaService.finalizar(id);

            return res.status(200).json({
                success: true,
                message: 'Reserva finalizada correctamente.',
                data: reserva
            });

        } catch (error) {

            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
    },

    // Eliminar reserva
    async eliminar(req, res) {
        try {

            const { id } = req.params;

            const resultado = await ReservaService.eliminar(id);

            return res.status(200).json({
                success: true,
                message: resultado.mensaje
            });

        } catch (error) {

            return res.status(400).json({
                success: false,
                message: error.message
            });

        }
    }

};

module.exports = ReservaController;