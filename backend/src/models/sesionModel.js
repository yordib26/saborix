const db = require('../config/db');

async function consultarIntentos(clave, conexion) {
    // El UPSERT serializa intentos paralelos de la misma cuenta y dirección.
    const { rows: [fila] } = await conexion.query(`
        INSERT INTO auth_intentos (clave, vence_en)
        VALUES ($1, clock_timestamp())
        ON CONFLICT (clave) DO UPDATE SET clave = EXCLUDED.clave
        RETURNING fallos, vence_en <= clock_timestamp() AS vencida,
            GREATEST(1, CEIL(EXTRACT(EPOCH FROM (vence_en - clock_timestamp()))))::integer AS espera`,
        [clave]);
    return fila;
}

async function registrarFallo(clave, conexion) {
    await conexion.query(`
        UPDATE auth_intentos
        SET fallos = CASE WHEN vence_en <= instante.ahora THEN 1 ELSE LEAST(fallos + 1, 5) END,
            vence_en = CASE WHEN vence_en <= instante.ahora
                THEN instante.ahora + interval '15 minutes' ELSE vence_en END
        FROM (SELECT clock_timestamp() AS ahora) AS instante
        WHERE clave = $1`, [clave]);
}

async function reiniciarIntentos(clave, conexion) {
    await conexion.query('DELETE FROM auth_intentos WHERE clave = $1', [clave]);
}

async function crear(id, usuario, expiraEn, conexion) {
    await conexion.query(`
        INSERT INTO auth_sesiones (id, id_usuario, rol, expira_en)
        VALUES ($1, $2, $3, $4)`, [id, usuario.id_usuario, usuario.rol, expiraEn]);
}

async function activa(id, idUsuario, rol) {
    const { rowCount } = await db.query(`
        SELECT 1 FROM auth_sesiones WHERE id = $1 AND id_usuario = $2 AND rol = $3
            AND revocada_en IS NULL AND expira_en > clock_timestamp()`, [id, idUsuario, rol]);
    return rowCount === 1;
}

async function revocar(id, idUsuario) {
    await db.query(`
        UPDATE auth_sesiones SET revocada_en = clock_timestamp()
        WHERE id = $1 AND id_usuario = $2 AND revocada_en IS NULL`, [id, idUsuario]);
}

module.exports = { consultarIntentos, registrarFallo, reiniciarIntentos, crear, activa, revocar };
