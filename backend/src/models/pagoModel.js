const db = require('../config/db');

const PagoModel = {

    async registrar(pago){

        const query=`
        INSERT INTO pagos
        (id_factura,metodo_pago,valor,estado)
        VALUES($1,$2,$3,$4)
        RETURNING *;
        `;

        const values=[
            pago.id_factura,
            pago.metodo_pago,
            pago.valor,
            pago.estado
        ];

        const {rows}=await db.query(query,values);

        return rows[0];

    },

    async obtenerTodos(){

        const query=`
        SELECT
        p.*,
        f.numero_factura
        FROM pagos p
        INNER JOIN facturas f
        ON p.id_factura=f.id_factura
        ORDER BY p.id_pago DESC;
        `;

        const {rows}=await db.query(query);

        return rows;

    }

};

module.exports = PagoModel;