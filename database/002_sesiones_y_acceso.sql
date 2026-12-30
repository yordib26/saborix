-- RFC-E-001: migración aditiva; no modifica usuarios, mesas, reservas ni pagos.
CREATE TABLE IF NOT EXISTS auth_sesiones (
    id UUID PRIMARY KEY,
    id_usuario INTEGER NOT NULL REFERENCES usuarios (id_usuario) ON DELETE CASCADE,
    rol VARCHAR(20) NOT NULL,
    creada_en TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expira_en TIMESTAMPTZ NOT NULL,
    revocada_en TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS auth_sesiones_expira ON auth_sesiones (expira_en);

CREATE OR REPLACE FUNCTION auth_revocar_sesiones_usuario() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    UPDATE auth_sesiones SET revocada_en = clock_timestamp()
    WHERE id_usuario = NEW.id_usuario AND revocada_en IS NULL;
    RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER auth_usuarios_revocar_sesiones
AFTER UPDATE OF rol, estado, password_hash ON usuarios
FOR EACH ROW WHEN (
    OLD.rol IS DISTINCT FROM NEW.rol OR OLD.estado IS DISTINCT FROM NEW.estado
    OR OLD.password_hash IS DISTINCT FROM NEW.password_hash
)
EXECUTE FUNCTION auth_revocar_sesiones_usuario();

CREATE TABLE IF NOT EXISTS auth_intentos (
    clave CHAR(64) PRIMARY KEY,
    fallos INTEGER NOT NULL DEFAULT 0 CHECK (fallos BETWEEN 0 AND 5),
    vence_en TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS auth_intentos_vence ON auth_intentos (vence_en);
