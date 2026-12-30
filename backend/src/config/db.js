const { Pool } = require('pg');
require('dotenv').config({ quiet: true });

const pool = new Pool({
    host: process.env.PG_HOST,
    port: process.env.PG_PORT,
    user: process.env.PG_USER,
    password: process.env.PG_PASSWORD,
    database: process.env.PG_DATABASE
});

pool.enTransaccion = async (operacion) => {
    const cliente = await pool.connect();
    let descartar = false;
    try {
        await cliente.query('BEGIN');
        const resultado = await operacion(cliente);
        await cliente.query('COMMIT');
        return resultado;
    } catch (error) {
        try {
            await cliente.query('ROLLBACK');
        } catch {
            descartar = true;
        }
        throw error;
    } finally {
        cliente.release(descartar);
    }
};

module.exports = pool;
