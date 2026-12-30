# SABORIX

Sistema web para consultar disponibilidad de mesas, gestionar reservas y registrar pagos simulados. Consulta las [versiones publicadas](https://github.com/yordib26/saborix/releases) para trabajar con un tag concreto.

## Estructura

| Ruta | Contenido |
|---|---|
| `backend/` | API REST en Node.js y Express, servicios, modelos y pruebas de integración en `backend/test/`. |
| `saborix-frontend1/` | Aplicación Angular, proxy `/api`, servidor compilado y pruebas. |
| `database/schema.sql` | Esquema inicial PostgreSQL para una base nueva. |
| `database/001_reservas_y_auditoria.sql` | Migración aditiva de reservas y auditoría. |
| `database/002_sesiones_y_acceso.sql` | Migración aditiva para sesiones revocables y control de intentos fallidos (RFC-E-001). |
| `DIAGNOSTICO.md` y `VERIFICACION-WEB.md` | Diagnóstico inicial, trazabilidad de correcciones y resultados de pruebas. |

## Instalación

El laboratorio se verificó con Node.js **24.14.1**, npm **11.19.0** y PostgreSQL **18.3**. Los siguientes comandos usan PowerShell y parten de un directorio donde se pueda clonar el repositorio:

```powershell
git clone https://github.com/yordib26/saborix.git
cd saborix
npm --prefix backend ci
npm --prefix saborix-frontend1 ci
Copy-Item backend/.env.example backend/.env
```

Configura `backend/.env` en tu equipo:

| Variables | Uso |
|---|---|
| `HOST`, `PORT` | La API local escucha por defecto en `127.0.0.1:3000`. |
| `PG_HOST`, `PG_PORT`, `PG_USER`, `PG_PASSWORD`, `PG_DATABASE` | Servidor, rol y base PostgreSQL. Los valores de ejemplo apuntan al laboratorio `127.0.0.1:55432` y a `saborix_laboratorio`. |
| `JWT_SECRET` | Secreto exclusivo del ambiente. Genera el valor localmente; no lo compartas ni lo subas a Git. La sesión dura 15 minutos y no se renueva de forma automática. |
| `FRONTEND_URL` | Origen permitido por la API, `http://localhost:4200` en desarrollo. |
| `PAGOS_SIMULADOS` | Usa `true` en el laboratorio si quieres probar pagos. No hay cargos ni pasarela real. |

## Base de datos

Crea una base PostgreSQL de prueba y asigna su propiedad a un rol de laboratorio. Para una base **vacía** con los valores de ejemplo, ejecuta desde la raíz:

```powershell
psql -h 127.0.0.1 -p 55432 -U saborix_local -d saborix_laboratorio -v ON_ERROR_STOP=1 --single-transaction -f database/schema.sql -f database/001_reservas_y_auditoria.sql -f database/002_sesiones_y_acceso.sql
```

Si la base ya está inicializada, aplica solo las migraciones pendientes en orden. Al actualizar desde `v1.0.0` basta con `database/002_sesiones_y_acceso.sql`; los usuarios deben iniciar sesión de nuevo. En el laboratorio del puerto `55432` puedes ejecutar `node seed-laboratorio.js` desde `backend/`. `SABORIX_DEMO_DATABASE` identifica la base de demostración; por defecto es `saborix_laboratorio`. Las credenciales de prueba quedan en `backend/.env.demo`, excluido de Git.

## Ejecución local

Desde la raíz, ejecuta cada servicio en un terminal distinto:

```powershell
npm --prefix backend run dev
npm --prefix saborix-frontend1 start -- --host localhost
```

- Aplicación: <http://localhost:4200>. Registra un cliente desde la pantalla de acceso, busca una mesa y solicita una reserva con fecha, hora de inicio y hora de fin.
- Estado de la API: <http://127.0.0.1:3000/>.
- El personal autorizado confirma o finaliza reservas. Un pago simulado solo puede registrarse para una reserva confirmada; no requiere datos de tarjeta.
- Para ejecutar la compilación con el servidor Angular: `npm --prefix saborix-frontend1 run build` y `npm --prefix saborix-frontend1 run serve:ssr:saborix-frontend1`. El servidor compilado reenvía `/api` a `SABORIX_API_URL`, que por defecto es `http://127.0.0.1:3000`.

## Verificación

```powershell
npm --prefix saborix-frontend1 test -- --watch=false
npm --prefix saborix-frontend1 run build
```

Para las pruebas de integración crea una **base exclusiva** de nombre `saborix_ci_<número>` y aplica el esquema y ambas migraciones. Ejecuta `npm --prefix backend test` definiendo `PG_HOST=127.0.0.1`, `PG_PORT=55432` y `PG_DATABASE` con el nombre de esa base en el entorno del proceso. El ejecutor rechaza la base de demostración. Consulta el recorrido manual en [VERIFICACION-WEB.md](VERIFICACION-WEB.md).

## Aplicación móvil y línea base

Las líneas base de este trabajo son web. Solo se dispone del APK original externo al repositorio; no se certifica la integración móvil. `v1.0.0` identifica la línea base previa a RFC-E-001.

### Operación del cambio de autenticación

- `POST /api/auth/logout` revoca únicamente la sesión presentada y devuelve `204`. Un cambio de rol, estado o contraseña en la cuenta revoca sus sesiones.
- Cinco errores de acceso por cuenta y dirección de conexión bloquean esa combinación durante la ventana de 15 minutos. La API devuelve `429` con `Retry-After`. No toma la dirección de encabezados enviados por el cliente. En un proxy que concentra conexiones se aplica el límite por cuenta y dirección del proxy.
- Antes de revertir a `v1.0.0`, suspende temporalmente escrituras, conserva el respaldo y rota `JWT_SECRET` para invalidar las sesiones emitidas por ambos builds. La migración es aditiva: puedes conservar sus tablas. Comprueba permisos, reservas y pagos antes de reabrir.
