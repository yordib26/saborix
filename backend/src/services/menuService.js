const MenuModel = require('../models/menuModel');

const MenuService = {

    // Obtener todos los productos
    async obtenerTodos() {

        return await MenuModel.obtenerTodos();

    },

    // Obtener un producto por ID
    async obtenerPorId(id) {

        const producto = await MenuModel.obtenerPorId(id);

        if (!producto) {
            throw new Error('Producto no encontrado.');
        }

        return producto;

    },

    // Crear producto
    async crear(data) {

        const {
            nombre,
            descripcion,
            precio,
            stock,
            categoria
        } = data;

        // Validaciones
        if (!nombre || !precio || stock === undefined || !categoria) {
            throw new Error('Todos los campos obligatorios deben ser completados.');
        }

        if (precio <= 0) {
            throw new Error('El precio debe ser mayor que cero.');
        }

        if (stock < 0) {
            throw new Error('El stock no puede ser negativo.');
        }

        const nuevoProducto = await MenuModel.crear({
            nombre,
            descripcion,
            precio,
            stock,
            categoria
        });

        return nuevoProducto;

    },

    // Actualizar producto
    async actualizar(id, data) {

        const producto = await MenuModel.obtenerPorId(id);

        if (!producto) {
            throw new Error('Producto no encontrado.');
        }

        const {
            nombre,
            descripcion,
            precio,
            stock,
            categoria,
            estado
        } = data;

        if (!nombre || !precio || stock === undefined || !categoria) {
            throw new Error('Todos los campos obligatorios deben ser completados.');
        }

        if (precio <= 0) {
            throw new Error('El precio debe ser mayor que cero.');
        }

        if (stock < 0) {
            throw new Error('El stock no puede ser negativo.');
        }

        return await MenuModel.actualizar(id, {
            nombre,
            descripcion,
            precio,
            stock,
            categoria,
            estado
        });

    },

    // Eliminar producto
    async eliminar(id) {

        const producto = await MenuModel.obtenerPorId(id);

        if (!producto) {
            throw new Error('Producto no encontrado.');
        }

        await MenuModel.eliminar(id);

        return {
            mensaje: 'Producto eliminado correctamente.'
        };

    }

};

module.exports = MenuService;