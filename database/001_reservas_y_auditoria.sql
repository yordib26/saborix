-- Aplicar sobre database/schema.sql. Los registros anteriores conservan sus datos.
ALTER TABLE reservas ADD COLUMN IF NOT EXISTS hora_fin TIME;
ALTER TABLE reservas ADD COLUMN IF NOT EXISTS observacion TEXT;
ALTER TABLE reservas ADD COLUMN IF NOT EXISTS clave_solicitud VARCHAR(100);
CREATE UNIQUE INDEX IF NOT EXISTS reservas_cliente_solicitud
    ON reservas (id_cliente, clave_solicitud);
CREATE INDEX IF NOT EXISTS reservas_mesa_fecha
    ON reservas (id_mesa, fecha) WHERE estado = 'Confirmada';
ALTER TABLE pagos ADD COLUMN IF NOT EXISTS simulado BOOLEAN;
ALTER TABLE historial ADD COLUMN IF NOT EXISTS actor_id INTEGER REFERENCES usuarios(id_usuario);
ALTER TABLE historial ADD COLUMN IF NOT EXISTS operacion VARCHAR(40);
ALTER TABLE historial ADD COLUMN IF NOT EXISTS entidad VARCHAR(30);
ALTER TABLE historial ADD COLUMN IF NOT EXISTS entidad_id INTEGER;
ALTER TABLE historial ADD COLUMN IF NOT EXISTS resultado VARCHAR(30);

-- NOT VALID conserva registros previos y sí comprueba las escrituras nuevas.
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'reservas'::regclass AND conname = 'reservas_intervalo_valido') THEN
        ALTER TABLE reservas ADD CONSTRAINT reservas_intervalo_valido CHECK (hora_fin > hora) NOT VALID;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'pagos'::regclass AND conname = 'pagos_monto_positivo') THEN
        ALTER TABLE pagos ADD CONSTRAINT pagos_monto_positivo CHECK (monto > 0) NOT VALID;
    END IF;
END $$;

CREATE TABLE IF NOT EXISTS productos (
    id_producto SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    precio NUMERIC(10,2) NOT NULL CHECK (precio >= 0),
    stock INTEGER NOT NULL CHECK (stock >= 0),
    categoria VARCHAR(60),
    estado VARCHAR(30) DEFAULT 'Activo'
);
