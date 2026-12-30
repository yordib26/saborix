const servicio = require('../services/mesaService');

module.exports = {
    async obtenerTodas(req, res) {
        res.json(await servicio.listar());
    },
    async obtenerUna(req, res) {
        res.json(await servicio.buscar(req.params.id));
    },
    async disponibles(req, res) {
        res.json(await servicio.disponibles(req.query));
    },
    async crear(req, res) {
        res.status(201).json(await servicio.crear(req.body ?? {}));
    },
    async actualizar(req, res) {
        res.json(await servicio.actualizar(req.params.id, req.body ?? {}));
    },
    async cambiarEstado(req, res) {
        res.json(await servicio.estado(req.params.id, req.body?.estado));
    },
    async eliminar(req, res) {
        await servicio.eliminar(req.params.id);
        res.json({ mensaje: 'Mesa eliminada correctamente.' });
    }
};
