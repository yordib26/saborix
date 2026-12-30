const MenuService = require('../services/menuService');

const MenuController = {

    // Obtener todos los productos
    async obtenerTodos(req, res) {
        try {

            const productos = await MenuService.obtenerTodos();

            return res.status(200).json({
                success: true,
                data: productos
            });

        } catch (error) {

            return res.status(500).json({
                success: false,
                message: error.message
            });

        }
    },

    // Obtener un producto por ID
    async obtenerPorId(req, res) {
        try {

            const { id } = req.params;

            const producto = await MenuService.obtenerPorId(id);

            return res.status(200).json({
                success: true,
                data: producto
            });

        } catch (error) {

            return res.status(404).json({
                success: false,
                message: error.message
            });

        }
    },

    // Crear un producto
    async crear(req, res) {
        try {

            const producto = await MenuService.crear(req.body);

            return res.status(201).json({
                success: true,
                message: 'Producto creado correctamente.',
                data: producto
            });

        } catch (error) {

            return res.status(400).json({
                success: false,
                message: error.message
            });

        }
    },

    // Actualizar un producto
    async actualizar(req, res) {
        try {

            const { id } = req.params;

            const producto = await MenuService.actualizar(
                id,
                req.body
            );

            return res.status(200).json({
                success: true,
                message: 'Producto actualizado correctamente.',
                data: producto
            });

        } catch (error) {

            return res.status(400).json({
                success: false,
                message: error.message
            });

        }
    },

    // Eliminar un producto
    async eliminar(req, res) {
        try {

            const { id } = req.params;

            const resultado = await MenuService.eliminar(id);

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

module.exports = MenuController;