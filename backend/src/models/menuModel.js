const db = require('../config/db');

const MenuModel = {

    async obtenerTodos(){

        const {rows}=await db.query(
            "SELECT * FROM productos ORDER BY id_producto;"
        );

        return rows;

    },

    async obtenerPorId(id){

        const {rows}=await db.query(
            "SELECT * FROM productos WHERE id_producto=$1",
            [id]
        );

        return rows[0];

    },

    async crear(producto){

        const query=`
        INSERT INTO productos
        (nombre,descripcion,precio,stock,categoria)
        VALUES($1,$2,$3,$4,$5)
        RETURNING *;
        `;

        const values=[
            producto.nombre,
            producto.descripcion,
            producto.precio,
            producto.stock,
            producto.categoria
        ];

        const {rows}=await db.query(query,values);

        return rows[0];

    },

    async actualizar(id,producto){

        const query=`
        UPDATE productos
        SET
        nombre=$1,
        descripcion=$2,
        precio=$3,
        stock=$4,
        categoria=$5,
        estado=$6
        WHERE id_producto=$7
        RETURNING *;
        `;

        const values=[
            producto.nombre,
            producto.descripcion,
            producto.precio,
            producto.stock,
            producto.categoria,
            producto.estado,
            id
        ];

        const {rows}=await db.query(query,values);

        return rows[0];

    },

    async eliminar(id){

        await db.query(
            "DELETE FROM productos WHERE id_producto=$1",
            [id]
        );

    }

};

module.exports = MenuModel;