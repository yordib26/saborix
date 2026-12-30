class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

function entero(valor, campo) {
    const numero = Number(valor);
    if (!['string', 'number'].includes(typeof valor) || !/^\d+$/.test(String(valor)) ||
        !Number.isInteger(numero) || numero < 1 || numero > 2147483647) {
        throw new HttpError(400, `${campo} debe ser un entero positivo.`);
    }
    return numero;
}

const esPersonal = (usuario) => ['Administrador', 'Empleado'].includes(usuario.rol);

module.exports = { HttpError, entero, esPersonal };
