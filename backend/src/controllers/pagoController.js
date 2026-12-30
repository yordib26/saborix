const servicio = require('../services/pagoService');

module.exports = {
    async obtenerTodos(req, res) {
        res.json({ success: true, data: await servicio.obtenerTodos(req.usuario) });
    },
    async registrar(req, res) {
        res.json({ success: true, data: await servicio.registrar(req.body ?? {}, req.usuario) });
    }
};
