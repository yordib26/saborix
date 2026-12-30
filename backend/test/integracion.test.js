const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID, randomBytes } = require('node:crypto');
const { once } = require('node:events');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Las pruebas de integración escriben datos y crean un trigger de fallo controlado.
if (!/^saborix_(?:[a-z0-9]+_)*ci_\d+$/.test(process.env.PG_DATABASE ?? '') ||
    process.env.PG_HOST !== '127.0.0.1' || process.env.PG_PORT !== '55432') {
    throw new Error('Usa una base exclusiva saborix_ci_<número> del clúster de laboratorio.');
}
process.env.PAGOS_SIMULADOS = 'true';
const db = require('../src/config/db');
const app = require('../src/server');

const password = randomBytes(20).toString('base64url');
const correo = `${randomUUID()}@example.test`;
const correoAjeno = `${randomUUID()}@example.test`;
const fecha = '2030-05-20';
let servidor;
let url;
let token;
let ajeno;
let admin;
let idMesa;
let idCliente;

async function api(ruta, { method = 'GET', sesion, datos, clave } = {}) {
    const respuesta = await fetch(`${url}/api${ruta}`, {
        method, headers: {
            ...(sesion ? { Authorization: `Bearer ${sesion}` } : {}),
            ...(datos ? { 'Content-Type': 'application/json' } : {}),
            ...(clave ? { 'Idempotency-Key': clave } : {})
        },
        body: datos ? JSON.stringify(datos) : undefined
    });
    const body = respuesta.status === 204 ? null : await respuesta.json();
    return { status: respuesta.status, body, headers: respuesta.headers };
}

async function login(email) {
    const respuesta = await api('/auth/login', { method: 'POST', datos: { correo: email, password } });
    assert.equal(respuesta.status, 200);
    assert.equal(Object.hasOwn(respuesta.body.usuario, 'password_hash'), false);
    return respuesta.body.token;
}

function reserva(hora, hora_fin, campos = {}) {
    return { id_mesa: idMesa, fecha, hora, hora_fin, cantidad_personas: 4, ...campos };
}

before(async () => {
    servidor = app.listen(0, '127.0.0.1');
    await once(servidor, 'listening');
    url = `http://127.0.0.1:${servidor.address().port}`;
    const correoAdmin = `${randomUUID()}@example.test`;
    const { rows: [usuario] } = await db.query(`
        INSERT INTO usuarios (correo, password_hash, rol) VALUES ($1, $2, 'Administrador')
        RETURNING id_usuario`, [correoAdmin, await bcrypt.hash(password, 10)]);
    await db.query('INSERT INTO administradores (id_usuario, nombre, correo) VALUES ($1, $2, $3)',
        [usuario.id_usuario, 'Administrador de pruebas', correoAdmin]);
    admin = await login(correoAdmin);
    for (const email of [correo, correoAjeno]) {
        const { status, body } = await api('/auth/register', {
            method: 'POST', datos: { correo: email, nombre: 'Cliente de pruebas', password, rol: 'Administrador' }
        });
        assert.equal(status, 201);
        assert.equal(body.data.rol, 'Cliente');
        if (email === correo) idCliente = body.data.id_cliente;
    }
    token = await login(correo);
    ajeno = await login(correoAjeno);
    const { status, body } = await api('/mesas', {
        method: 'POST', sesion: admin, datos: { numero_mesa: 910, capacidad: 4, area: 'Pruebas' }
    });
    assert.equal(status, 201);
    idMesa = body.id_mesa;
});

after(async () => {
    if (servidor) {
        servidor.close();
        await once(servidor, 'close');
    }
    await db.end();
});

test('RF-01, RF-02, RF-03 y RF-04: autenticación, rechazo por rol y datos únicos', async () => {
    assert.equal((await api('/auth/profile')).status, 401);
    assert.equal((await api('/auth/profile', { sesion: 'invalida' })).status, 401);
    assert.equal((await api('/auth/profile', { sesion: token })).body.data.id_cliente, idCliente);
    assert.equal((await api('/auth/login', { method: 'POST', datos: { correo, password: randomUUID() } })).status, 401);
    assert.equal((await api('/auth/register', { method: 'POST', datos: { correo, password, nombre: 'Duplicado' } })).status, 409);
    assert.equal((await api('/mesas', { method: 'POST', sesion: token, datos: { numero_mesa: 911, capacidad: 2 } })).status, 403);
    assert.equal((await api('/auth/usuarios', { sesion: token })).status, 403);
    assert.equal((await api('/auth/usuarios', { sesion: admin })).body.data.length, 3);
    const perfil = await api('/auth/profile', {
        method: 'PUT', sesion: token, datos: { nombre: 'Cliente editado', correo, telefono: '0000000000', rol: 'Administrador' }
    });
    assert.equal(perfil.status, 200);
    assert.equal(perfil.body.data.rol, 'Cliente');
    assert.equal((await api('/historial', { sesion: token })).status, 403);
});

test('RF-05 a RF-09: intervalo, concurrencia, propiedad, idempotencia y auditoría', async () => {
    const primera = reserva('18:00', '19:00');
    const segunda = reserva('18:30', '19:30');
    const clave = randomUUID();
    const enviar = (datos, sesion = token, llave) => api('/reservas', { method: 'POST', sesion, datos, clave: llave });
    assert.equal((await enviar(reserva('18:00', '18:00'))).status, 400);
    assert.equal((await enviar(reserva('18:00', '19:00', { cantidad_personas: 5 }))).status, 409);
    const solicitudes = await Promise.all([enviar(primera, token, clave), enviar(primera, token, clave)]);
    assert.deepEqual(solicitudes.map(r => r.status).sort(), [200, 201]);
    assert.equal(solicitudes[0].body.data.id_reserva, solicitudes[1].body.data.id_reserva);
    const id1 = solicitudes[0].body.data.id_reserva;
    const otra = await enviar(segunda);
    assert.equal(otra.status, 201);
    const id2 = otra.body.data.id_reserva;
    assert.equal((await api(`/reservas/${id1}`, { sesion: ajeno })).status, 403);
    assert.equal((await api('/reservas', { sesion: ajeno })).body.data.length, 0);
    assert.equal((await api(`/reservas/confirmar/${id1}`, { method: 'PUT', sesion: token })).status, 403);

    const confirmar = (id) => api(`/reservas/confirmar/${id}`, { method: 'PUT', sesion: admin });
    const resultados = await Promise.all([confirmar(id1), confirmar(id2)]);
    assert.deepEqual(resultados.map(r => r.status).sort(), [200, 409]);
    const confirmada = resultados.find(r => r.status === 200).body.data;
    const id = confirmada.id_reserva;
    const inicio = confirmada.hora.slice(0, 5);
    const fin = confirmada.hora_fin.slice(0, 5);
    const reducir = await api(`/mesas/${idMesa}`, {
        method: 'PUT', sesion: admin, datos: { numero_mesa: 910, capacidad: 2 }
    });
    assert.equal(reducir.status, 409);
    const disponibles = async (hora, hora_fin, capacidad) => (await api(
        `/mesas/disponibles?fecha=${fecha}&hora=${hora}&hora_fin=${hora_fin}&cantidad_personas=${capacidad}`, { sesion: token })
    ).body.some(mesa => mesa.id_mesa === idMesa);
    assert.equal(await disponibles(inicio, fin, 4), false);
    assert.equal(await disponibles(fin, '20:00', 4), true);
    assert.equal(await disponibles(fin, '20:00', 5), false);
    const consecutiva = await enviar(reserva(fin, '20:00'));
    assert.equal((await confirmar(consecutiva.body.data.id_reserva)).status, 200);

    const pagar = (datos, sesion = token) => api('/pagos', { method: 'POST', sesion, datos });
    const pago = { id_reserva: id, metodo_pago: 'Tarjeta' };
    assert.equal((await pagar(pago, ajeno)).status, 403);
    assert.equal((await pagar({ ...pago, id_reserva: 2147483647 })).status, 404);
    assert.equal((await pagar({ ...pago, monto: -1 })).status, 400);
    assert.equal((await pagar({ ...pago, metodo_pago: 'Otro' })).status, 400);
    const procesados = await Promise.all([pagar(pago), pagar(pago)]);
    assert.deepEqual(procesados.map(r => r.status), [200, 200]);
    assert.equal(procesados[0].body.data.simulado, true);
    assert.equal(procesados[0].body.data.id_pago, procesados[1].body.data.id_pago);
    assert.equal(procesados[0].body.data.monto, '32.00');

    assert.equal((await api(`/reservas/${id}`, {
        method: 'PUT', sesion: token, datos: reserva(inicio, fin, { observacion: 'Cambio de prueba' })
    })).status, 200);
    assert.equal((await api(`/reservas/cancelar/${id}`, { method: 'PUT', sesion: token })).status, 200);
    assert.equal(await disponibles(inicio, fin, 4), true);
    assert.equal((await confirmar(id)).status, 409);
    const eventos = (await api('/historial', { sesion: admin })).body.data;
    assert.equal(eventos.filter(e => e.operacion === 'pagar').length, 1);
    assert.deepEqual(eventos.filter(e => e.entidad === 'reserva' && e.entidad_id === id).map(e => e.operacion),
        ['cancelar', 'modificar', 'confirmar', 'crear']);
});

test('INC-04 y RF-05: una reserva anterior sin hora de fin se conserva y bloquea el día', async () => {
    const { rows: [anterior] } = await db.query(`
        INSERT INTO reservas (id_cliente, id_mesa, fecha, hora, cantidad_personas, estado)
        VALUES ($1, $2, '2030-05-21', '18:00', 4, 'Confirmada')
        RETURNING id_reserva, hora_fin`, [idCliente, idMesa]);
    assert.equal(anterior.hora_fin, null);
    const { body } = await api('/mesas/disponibles?fecha=2030-05-21&hora=10:00&hora_fin=11:00&cantidad_personas=4', {
        sesion: token
    });
    assert.equal(body.some(mesa => mesa.id_mesa === idMesa), false);
    assert.equal((await api(`/reservas/${anterior.id_reserva}`, { sesion: token })).body.data.hora_fin, null);
});

test('RF-12: si falla el historial, se revierten la reserva y el pago', async () => {
    const contar = async () => (await db.query(`
        SELECT (SELECT count(*) FROM reservas) AS reservas, (SELECT count(*) FROM pagos) AS pagos,
               (SELECT count(*) FROM historial) AS historial`)).rows[0];
    const anterior = await contar();
    await db.query(`
        CREATE FUNCTION interrumpir_historial_de_prueba() RETURNS trigger LANGUAGE plpgsql AS $$
        BEGIN RAISE EXCEPTION 'Fallo de auditoría inducido para la prueba'; END; $$;
        CREATE TRIGGER interrumpir_historial_de_prueba BEFORE INSERT ON historial
        FOR EACH ROW EXECUTE FUNCTION interrumpir_historial_de_prueba()`);
    try {
        const respuesta = await api('/reservas', {
            method: 'POST', sesion: token, datos: reserva('20:00', '21:00')
        });
        assert.equal(respuesta.status, 500);
        assert.deepEqual(await contar(), anterior);
    } finally {
        await db.query('DROP TRIGGER interrumpir_historial_de_prueba ON historial; DROP FUNCTION interrumpir_historial_de_prueba()');
    }
});

test('RFC-E-001: salida revocable, sesión independiente y vencimiento', async () => {
    const primera = await login(correo);
    const otra = await login(correo);
    const sesion = jwt.decode(primera);
    assert.equal(sesion.exp - sesion.iat, 900);
    assert.match(sesion.sid, /^[\da-f-]{36}$/);
    assert.equal((await api('/auth/logout', { method: 'POST', sesion: primera })).status, 204);
    assert.equal((await api('/auth/profile', { sesion: primera })).status, 401);
    assert.equal((await api('/reservas', { method: 'POST', sesion: primera, datos: reserva('21:00', '22:00') })).status, 401);
    assert.equal((await api('/auth/profile', { sesion: otra })).status, 200);
    await db.query("UPDATE auth_sesiones SET expira_en = clock_timestamp() - interval '1 second' WHERE id = $1",
        [jwt.decode(otra).sid]);
    assert.equal((await api('/auth/profile', { sesion: otra })).status, 401);
    const { rows: [fila] } = await db.query(
        'SELECT count(*)::int AS total FROM reservas WHERE hora = $1', ['21:00']);
    assert.equal(fila.total, 0);
});

test('RFC-E-001: intentos concurrentes limitados y acceso recuperado al vencer la ventana', async () => {
    const cuenta = `${randomUUID()}@example.test`;
    assert.equal((await api('/auth/register', {
        method: 'POST', datos: { correo: cuenta, password, nombre: 'Cuenta para límite de acceso' }
    })).status, 201);
    const fallos = await Promise.all(Array.from({ length: 6 }, () => api('/auth/login', {
        method: 'POST', datos: { correo: cuenta, password: randomUUID() }
    })));
    assert.deepEqual(fallos.map(r => r.status).sort(), [401, 401, 401, 401, 401, 429]);
    const limitado = await api('/auth/login', { method: 'POST', datos: { correo: cuenta, password } });
    assert.equal(limitado.status, 429);
    assert(Number(limitado.headers.get('retry-after')) >= 1);
    assert(Number(limitado.headers.get('retry-after')) <= 900);
    assert.equal((await api('/auth/profile', { sesion: await login(correoAjeno) })).status, 200);
    const vencidas = await db.query("UPDATE auth_intentos SET vence_en = clock_timestamp() - interval '1 second' WHERE fallos = 5");
    assert.equal(vencidas.rowCount, 1);
    assert.equal((await api('/auth/profile', { sesion: await login(cuenta) })).status, 200);
});

test('RFC-E-001: una cuenta desactivada revoca todas las sesiones aunque se reactive', async () => {
    const primera = await login(correoAjeno);
    const segunda = await login(correoAjeno);
    await db.query("UPDATE usuarios SET estado = 'Inactivo' WHERE correo = $1", [correoAjeno]);
    assert.equal((await api('/auth/profile', { sesion: primera })).status, 401);
    await db.query("UPDATE usuarios SET estado = 'Activo' WHERE correo = $1", [correoAjeno]);
    assert.equal((await api('/auth/profile', { sesion: segunda })).status, 401);
    assert.equal((await api('/auth/profile', { sesion: await login(correoAjeno) })).status, 200);
});
