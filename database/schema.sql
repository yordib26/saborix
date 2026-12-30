-- Esquema de BD_Saborix.txt, sin CREATE DATABASE ni datos originales.

CREATE TABLE usuarios(
    id_usuario SERIAL PRIMARY KEY,
    correo VARCHAR(120) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    rol VARCHAR(20) NOT NULL,
    estado VARCHAR(20) DEFAULT 'Activo'
);

CREATE TABLE administradores(
    id_admin SERIAL PRIMARY KEY,

    id_usuario INTEGER UNIQUE NOT NULL,

    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(120) UNIQUE NOT NULL,
    telefono VARCHAR(20),
    direccion VARCHAR(200),

    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY(id_usuario)
    REFERENCES usuarios(id_usuario)
);

CREATE TABLE empleados(
    id_empleado SERIAL PRIMARY KEY,

    id_usuario INTEGER UNIQUE NOT NULL,

    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(120) UNIQUE NOT NULL,
    telefono VARCHAR(20),
    direccion VARCHAR(200),
    cargo VARCHAR(100),

    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY(id_usuario)
    REFERENCES usuarios(id_usuario)
);

CREATE TABLE clientes(
    id_cliente SERIAL PRIMARY KEY,

    id_usuario INTEGER UNIQUE NOT NULL,

    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(120) UNIQUE NOT NULL,
    telefono VARCHAR(20),
    direccion VARCHAR(200),

    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY(id_usuario)
    REFERENCES usuarios(id_usuario)
);

CREATE TABLE mesas(
    id_mesa SERIAL PRIMARY KEY,

    numero_mesa INTEGER UNIQUE NOT NULL,
    capacidad INTEGER NOT NULL,
    area VARCHAR(50),
    estado VARCHAR(30)
);

CREATE TABLE disponibilidad_mesas(
    id_disponibilidad SERIAL PRIMARY KEY,

    id_mesa INTEGER NOT NULL,

    fecha DATE NOT NULL,
    hora TIME NOT NULL,

    disponible BOOLEAN,

    FOREIGN KEY(id_mesa)
    REFERENCES mesas(id_mesa)
);

CREATE TABLE reservas(
    id_reserva SERIAL PRIMARY KEY,

    id_cliente INTEGER NOT NULL,
    id_mesa INTEGER NOT NULL,

    fecha DATE NOT NULL,
    hora TIME NOT NULL,

    cantidad_personas INTEGER NOT NULL,

    estado VARCHAR(30),

    FOREIGN KEY(id_cliente)
    REFERENCES clientes(id_cliente),

    FOREIGN KEY(id_mesa)
    REFERENCES mesas(id_mesa)
);

CREATE TABLE pagos(
    id_pago SERIAL PRIMARY KEY,

    id_reserva INTEGER UNIQUE NOT NULL,

    monto NUMERIC(10,2),
    metodo_pago VARCHAR(30),
    estado VARCHAR(20),

    fecha_pago TIMESTAMP,

    FOREIGN KEY(id_reserva)
    REFERENCES reservas(id_reserva)
);

CREATE TABLE historial(
    id_historial SERIAL PRIMARY KEY,

    id_cliente INTEGER,

    detalle TEXT,

    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    estado VARCHAR(30),

    FOREIGN KEY(id_cliente)
    REFERENCES clientes(id_cliente)
);

CREATE TABLE estadisticas(
    id_estadistica SERIAL PRIMARY KEY,

    total_reservas INTEGER,
    total_ingresos NUMERIC(10,2),
    clientes_atendidos INTEGER,
    porcentaje_ocupacion NUMERIC(5,2),

    fecha_generacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
