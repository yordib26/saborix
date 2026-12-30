const servicio = require('../services/reservaService');

function transicion(accion) {
    return async (req, res) => {
        const data = await servicio.transicion(req.params.id, accion, req.usuario);
        res.json({ success: true, data });
    };
}

module.exports = {
    async obtenerTodas(req, res) {
        res.json({ success: true, data: await servicio.obtenerTodas(req.usuario) });
    },
    async obtenerPorId(req, res) {
        res.json({ success: true, data: await servicio.obtenerPorId(req.params.id, req.usuario) });
    },
    async crear(req, res) {
        const { reserva, creada } = await servicio.crear(req.body ?? {}, req.usuario, req.get('Idempotency-Key'));
        res.status(creada ? 201 : 200).json({ success: true, data: reserva });
    },
    async actualizar(req, res) {
        res.json({ success: true, data: await servicio.actualizar(req.params.id, req.body ?? {}, req.usuario) });
    },
    confirmar: transicion('confirmar'),
    cancelar: transicion('cancelar'),
    finalizar: transicion('finalizar')
};
