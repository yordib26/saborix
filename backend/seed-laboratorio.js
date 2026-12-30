const { existsSync, readFileSync, writeFileSync } = require('node:fs');
const { randomBytes } = require('node:crypto');
const { join } = require('node:path');
const bcrypt = require('bcrypt');
const db = require('./src/config/db');

const archivo = join(__dirname, '.env.demo');
const cuentas = [
    { clave: 'ADMIN', correo: 'admin@example.test', rol: 'Administrador', nombre: 'Admin laboratorio', tabla: 'administradores' },
    { clave: 'EMPLEADO', correo: 'empleado@example.test', rol: 'Empleado', nombre: 'Empleado laboratorio', tabla: 'empleados' }
];

async function preparar() {
    const { rows: [servidor] } = await db.query('SELECT current_database() AS base, inet_server_port() AS puerto');
    const baseDemo = process.env.SABORIX_DEMO_DATABASE || 'saborix_laboratorio';
    if (servidor.base !== baseDemo || servidor.puerto !== 55432 || process.env.PG_HOST !== '127.0.0.1') {
        throw new Error('Usa la base designada por SABORIX_DEMO_DATABASE en el clúster de laboratorio local del puerto 55432.');
    }
    if (!existsSync(archivo)) {
        const variables = cuentas.flatMap(({ clave, correo }) => [
            `${clave}_CORREO=${correo}`, `${clave}_PASSWORD=${randomBytes(18).toString('base64url')}`
        ]);
        writeFileSync(archivo, `${variables.join('\n')}\n`, { flag: 'wx', mode: 0o600 });
    }
    const variables = Object.fromEntries(readFileSync(archivo, 'utf8').trim().split(/\r?\n/).map(linea => linea.split('=')));

    await db.enTransaccion(async (conexion) => {
        for (const { clave, correo, rol, nombre, tabla } of cuentas) {
            const password = variables[`${clave}_PASSWORD`];
            if (!password) throw new Error(`Falta la contraseña de ${clave} en el archivo local de demostración.`);
            const { rows: [existente] } = await conexion.query(
                'SELECT rol, password_hash FROM usuarios WHERE correo = $1', [correo]);
            if (existente) {
                if (existente.rol !== rol || !await bcrypt.compare(password, existente.password_hash)) {
                    throw new Error(`La cuenta de demostración ${clave} ya existe con otros datos.`);
                }
                continue;
            }
            const { rows: [usuario] } = await conexion.query(`
                INSERT INTO usuarios (correo, password_hash, rol, estado) VALUES ($1, $2, $3, 'Activo')
                RETURNING id_usuario`, [correo, await bcrypt.hash(password, 10), rol]);
            await conexion.query(`INSERT INTO ${tabla} (id_usuario, nombre, correo) VALUES ($1, $2, $3)`,
                [usuario.id_usuario, nombre, correo]);
        }
        await conexion.query(`
            INSERT INTO mesas (numero_mesa, capacidad, area, estado) VALUES
                (1, 2, 'Salón', 'Disponible'), (2, 4, 'Salón', 'Disponible'),
                (3, 6, 'Terraza', 'Disponible'), (4, 8, 'Terraza', 'Ocupada')
            ON CONFLICT (numero_mesa) DO NOTHING`);
    });
    console.log('Datos de demostración disponibles. Las credenciales están en backend/.env.demo (solo local).');
}

preparar()
    .catch((error) => {
        console.error('No se pudo preparar el laboratorio:', error.code || error.message);
        process.exitCode = 1;
    })
    .finally(() => db.end());
