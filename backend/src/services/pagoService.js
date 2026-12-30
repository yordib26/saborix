const PagoModel = require('../models/pagoModel');

const METODOS_PAGO = [
    'Efectivo',
    'Tarjeta',
    'Transferencia'
];

const ESTADOS_PAGO = [
    'Pendiente',
    'Pagado',
    'Rechazado'
];

const PagoService = {

    // Obtener todos los pagos
    async obtenerTodos() {

        return await PagoModel.obtenerTodos();

    },

    // Registrar un pago
    async registrar(data) {

        const {
            id_factura,
            metodo_pago,
            valor,
            estado
        } = data;

        // Validar campos obligatorios
        if (!id_factura || !metodo_pago || valor === undefined) {
            throw new Error('Todos los campos obligatorios deben ser completados.');
        }

        // Validar método de pago
        if (!METODOS_PAGO.includes(metodo_pago)) {
            throw new Error('Método de pago no válido.');
        }

        // Validar valor
        if (Number(valor) <= 0) {
            throw new Error('El valor del pago debe ser mayor que cero.');
        }

        // Estado por defecto
        const estadoPago = estado || 'Pendiente';

        if (!ESTADOS_PAGO.includes(estadoPago)) {
            throw new Error('Estado del pago no válido.');
        }

        // Registrar pago
        const pago = await PagoModel.registrar({
            id_factura,
            metodo_pago,
            valor,
            estado: estadoPago
        });

        return pago;

    }

};

module.exports = PagoService;