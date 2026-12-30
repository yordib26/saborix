const mesaService = require('../services/mesaService');

// Obtener todas las mesas
const obtenerTodas = async (req, res) => {

    try {

        const mesas = await mesaService.listar();

        res.json(mesas);

    } catch (error) {

        res.status(500).json({
            mensaje: error.message
        });

    }

};

// Obtener una mesa por ID
const obtenerUna = async (req, res) => {

    try {

        const mesa = await mesaService.buscar(req.params.id);

        res.json(mesa);

    } catch (error) {

        res.status(404).json({
            mensaje: error.message
        });

    }

};

// Obtener mesas disponibles
const disponibles = async (req, res) => {

    try {

        const mesas = await mesaService.disponibles();

        res.json(mesas);

    } catch (error) {

        res.status(500).json({
            mensaje: error.message
        });

    }

};

// Crear una mesa
const crear = async (req, res) => {

    try {

        const mesa = await mesaService.crear(req.body);

        res.status(201).json(mesa);

    } catch (error) {

        res.status(400).json({
            mensaje: error.message
        });

    }

};

// Actualizar una mesa
const actualizar = async (req, res) => {

    try {

        const mesa = await mesaService.actualizar(
            req.params.id,
            req.body
        );

        res.json(mesa);

    } catch (error) {

        res.status(400).json({
            mensaje: error.message
        });

    }

};

// Cambiar solo el estado
const cambiarEstado = async (req, res) => {

    try {

        const mesa = await mesaService.estado(
            req.params.id,
            req.body.estado
        );

        res.json(mesa);

    } catch (error) {

        res.status(400).json({
            mensaje: error.message
        });

    }

};

// Eliminar una mesa
const eliminar = async (req, res) => {

    try {

        await mesaService.eliminar(req.params.id);

        res.json({
            mensaje: 'Mesa eliminada correctamente'
        });

    } catch (error) {

        res.status(404).json({
            mensaje: error.message
        });

    }

};

module.exports = {
    obtenerTodas,
    obtenerUna,
    disponibles,
    crear,
    actualizar,
    cambiarEstado,
    eliminar
};