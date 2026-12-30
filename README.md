# SABORIX

Sistema web para consultar disponibilidad de mesas, gestionar reservas y registrar pagos simulados. La versión de la rama `feature/INC-04-correcciones-web` es la **candidata web para revisión** ([Pull Requests](https://github.com/yordib26/saborix/pulls)).

## Estructura

| Ruta | Contenido |
|---|---|
| `backend/` | API REST en Node.js y Express, servicios, modelos y pruebas de integración en `backend/test/`. |
| `saborix-frontend1/` | Aplicación Angular, proxy `/api`, servidor compilado y pruebas. |
| `database/schema.sql` | Esquema inicial PostgreSQL para una base nueva. |
| `database/001_reservas_y_auditoria.sql` | Migración aditiva de reservas y auditoría. |
| `DIAGNOSTICO.md` y `VERIFICACION-WEB.md` | Diagnóstico inicial, trazabilidad de correcciones y resultados de pruebas. |

## Instalación

El laboratorio se verificó con Node.js **24.14.1**, npm **11.19.0** y PostgreSQL **18.3**. Los siguientes comandos usan PowerShell y parten de un directorio donde se pueda clonar el repositorio:

```powershell
git clone --branch feature/INC-04-correcciones-web https://github.com/yordib26/saborix.git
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
| `JWT_SECRET`, `JWT_EXPIRES` | Secreto exclusivo del ambiente y vigencia de la sesión. Genera el valor localmente; no lo compartas ni lo subas a Git. |
| `FRONTEND_URL` | Origen permitido por la API, `http://localhost:4200` en desarrollo. |
| `PAGOS_SIMULADOS` | Usa `true` en el laboratorio si quieres probar pagos. No hay cargos ni pasarela real. |

## Base de datos

Crea una base PostgreSQL de prueba y asigna su propiedad a un rol de laboratorio. Para una base **vacía** con los valores de ejemplo, ejecuta desde la raíz:

```powershell
psql -h 127.0.0.1 -p 55432 -U saborix_local -d saborix_laboratorio -v ON_ERROR_STOP=1 --single-transaction -f database/schema.sql -f database/001_reservas_y_auditoria.sql
```

Si la base ya contiene el esquema original, aplica únicamente `database/001_reservas_y_auditoria.sql`. En el laboratorio exacto del puerto `55432` puedes ejecutar `node seed-laboratorio.js` desde `backend/`. `SABORIX_DEMO_DATABASE` identifica la base de demostración; por defecto es `saborix_laboratorio`. El script comprueba esta configuración antes de ejecutar;  las credenciales que genera quedan en `backend/.env.demo`, excluido de Git.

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

Para las pruebas de integración crea una **base exclusiva** de nombre `saborix_ci_<número>` y aplica ambos archivos SQL. Ejecuta `npm --prefix backend test` definiendo `PG_HOST=127.0.0.1`, `PG_PORT=55432` y `PG_DATABASE` con el nombre de esa base en el entorno del proceso. El ejecutor rechaza la base de demostración. Consulta el recorrido manual y los resultados en [VERIFICACION-WEB.md](VERIFICACION-WEB.md).

## Aplicación móvil y línea base

Para esta revisión solo se dispone del APK original externo al repositorio. El código fuente y las pruebas del móvil quedaron fuera del alcance web acordado. La [candidata web](https://github.com/yordib26/saborix/pulls) está pendiente de revisión del equipo. La candidata no es **LB-1.0** y todavía no tiene etiqueta de liberación.
