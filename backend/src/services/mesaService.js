const mesaModel = require('../models/mesaModel');

// Obtener todas las mesas
const listar = async() => {

    return await mesaModel.obtenerTodas();

};

// Obtener mesas disponibles
const disponibles = async() => {

    return await mesaModel.disponibles();

};

// Obtener una mesa por ID
const buscar = async(id) => {

    const mesa = await mesaModel.obtenerPorId(id);

    if (!mesa) {
        throw new Error('Mesa no encontrada');
    }

    return mesa;

};



// Crear una mesa
const crear = async(data) => {

    if (!data.numero) {
        throw new Error('El número de mesa es obligatorio');
    }

    if (!data.capacidad) {
        throw new Error('La capacidad es obligatoria');
    }

    if (data.capacidad <= 0) {
        throw new Error('La capacidad debe ser mayor que cero');
    }

    if (!data.estado) {
        data.estado = 'Disponible';
    }

    const estados = [
        'Disponible',
        'Reservada',
        'Ocupada'
    ];

    if (!estados.includes(data.estado)) {
        throw new Error('Estado inválido');
    }

    return await mesaModel.crearMesa(data);

};

// Actualizar una mesa completa
const actualizar = async(id, data) => {

    const mesa = await mesaModel.obtenerPorId(id);

    if (!mesa) {
        throw new Error('Mesa no encontrada');
    }

    return await mesaModel.actualizarMesa(id, data);

};

// Cambiar solo el estado
const estado = async(id, nuevoEstado) => {

    const mesa = await mesaModel.obtenerPorId(id);

    if (!mesa) {
        throw new Error('Mesa no encontrada');
    }

    const estados = [
        'Disponible',
        'Reservada',
        'Ocupada'
    ];

    if (!estados.includes(nuevoEstado)) {
        throw new Error('Estado inválido');
    }

    return await mesaModel.actualizarEstado(id, nuevoEstado);

};

// Eliminar una mesa
const eliminar = async(id) => {

    const mesa = await mesaModel.obtenerPorId(id);

    if (!mesa) {
        throw new Error('Mesa no encontrada');
    }

    await mesaModel.eliminarMesa(id);

    return {
        mensaje: 'Mesa eliminada correctamente'
    };

};

module.exports = {
    listar,
    buscar,
    disponibles,
    crear,
    actualizar,
    estado,
    eliminar
};