const AuthService = require('../services/authService');

module.exports = {
    async register(req, res) {
        const usuario = await AuthService.register(req.body ?? {});
        res.status(201).json({ success: true, data: usuario });
    },
    async login(req, res) {
        const { correo, password } = req.body ?? {};
        res.json({ success: true, ...await AuthService.login(correo, password, req.ip) });
    },
    async logout(req, res) {
        await AuthService.revocarSesion(req.sesionId, req.usuario.id_usuario);
        res.status(204).end();
    },
    profile(req, res) {
        res.json({ success: true, data: req.usuario });
    },
    async editarPerfil(req, res) {
        res.json({ success: true, data: await AuthService.editarPerfil(req.usuario, req.body ?? {}) });
    },
    async listar(req, res) {
        res.json({ success: true, data: await AuthService.listar() });
    },
    async crearPersonal(req, res) {
        res.status(201).json({ success: true, data: await AuthService.crearPersonal(req.body ?? {}) });
    }
};
