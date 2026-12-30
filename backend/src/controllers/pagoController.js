const PagoService = require('../services/pagoService');

const PagoController = {

    // Obtener todos los pagos
    async obtenerTodos(req, res) {
        try {

            const pagos = await PagoService.obtenerTodos();

            return res.status(200).json({
                success: true,
                data: pagos
            });

        } catch (error) {

            return res.status(500).json({
                success: false,
                message: error.message
            });

        }
    },

    // Registrar un pago
    async registrar(req, res) {
        try {

            const pago = await PagoService.registrar(req.body);

            return res.status(201).json({
                success: true,
                message: 'Pago registrado correctamente.',
                data: pago
            });

        } catch (error) {

            return res.status(400).json({
                success: false,
                message: error.message
            });

        }
    }

};

module.exports = PagoController;