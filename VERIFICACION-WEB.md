# SABORIX — Correcciones y pruebas de la aplicación web

**Base:** copia suelta aprobada, commit del diagnóstico inicial `c71104e`.

**Rama local:** `feature/INC-04-correcciones-web`. **Verificación:** Windows, Node.js 24, PostgreSQL 18, Angular 21 y Microsoft Edge; 30 de diciembre de 2026.

## Cómo probar la aplicación

1. Abre [http://localhost:4200](http://localhost:4200). En **Regístrate aquí**, crea un cliente con un correo ficticio (por ejemplo, `cliente-prueba@example.test`) y una contraseña de prueba de al menos ocho caracteres.
2. En **Mesas**, elige una fecha futura, `19:00` como inicio, `20:00` como fin y dos personas. Pulsa **Buscar disponibilidad**, selecciona una mesa y pulsa **Solicitar reserva**. En **Mis reservas** debe aparecer como **Pendiente**.
3. Abre otra ventana privada, entra nuevamente en la aplicación e inicia sesión con `admin@example.test`. Lee el valor de `ADMIN_PASSWORD` en el archivo local `backend/.env.demo`. En **Reservas**, busca la solicitud y pulsa **Confirmar**.
4. Vuelve a la sesión del cliente. En **Mesas**, busca la misma fecha y franja: la mesa confirmada ya no se ofrece. Busca `20:00–21:00`: debe volver a aparecer si está operativa y no tiene otra reserva en esa franja. Una mesa de dos plazas tampoco debe aparecer cuando busques para cuatro personas.
5. En **Mis pagos**, elige **Simular pago** y después **Confirmar simulación**. Al recargar debe seguir como **Pagado · Simulado**. El navegador no solicita datos de tarjeta ni se realiza ningún cobro.
6. Cancela la reserva desde **Mis reservas**. En la sesión del administrador, abre **Historial clientes** y recarga: deben aparecer los eventos de creación, confirmación, pago y cancelación. El pago simulado y el historial se conservan tras la cancelación.

También puedes usar `empleado@example.test` con `EMPLEADO_PASSWORD` del mismo archivo. El empleado puede confirmar reservas y cambiar el estado operativo de una mesa, pero no puede crear mesas ni ver el historial administrativo.

### Reiniciar localmente

El clúster del laboratorio escucha en `127.0.0.1:55432`. El nombre de la base local se consulta en `PG_DATABASE`. Ya tiene aplicado `database/001_reservas_y_auditoria.sql`. Si se detiene, puedes arrancarlo con el `pg_ctl.exe` de PostgreSQL 18 y `-D` apuntando a ese directorio. El servicio PostgreSQL existente en el puerto `5432` no se utilizó.

- Backend: desde `backend/`, `npm run dev`. API: [http://127.0.0.1:3000/](http://127.0.0.1:3000/).
- Frontend: desde `saborix-frontend1/`, `npm start -- --host localhost`. El proxy local envía `/api` al backend. El servidor compilado de Angular también reenvía `/api`; puede configurarse con `SABORIX_API_URL`.
- Si faltan las dependencias, usa `npm ci` en ambas carpetas. En una base **nueva de laboratorio**, importa primero `database/schema.sql` y después `database/001_reservas_y_auditoria.sql`. En una base que ya contiene el esquema inicial aplica únicamente la migración. El script `node seed-laboratorio.js`, desde `backend/`, prepara las mesas y el personal de prueba en la base indicada; no imprime credenciales. Los pagos requieren `PAGOS_SIMULADOS=true` en el `.env` local.

## Registro por paso

| Paso | Estado | Cambio, archivos y commit | Prueba / resultado / pendiente |
|---|---|---|---|
| 05 · INC-04 | COMPLETADO | Migración aditiva `database/001_reservas_y_auditoria.sql` (`92bcaa1`). Modelos alineados con `id_cliente`, `numero_mesa`, `password_hash` y `id_reserva` (`04e59dc`). P-02, RF-06/08/09/12. | Se importaron el esquema y la migración en una base nueva, se reaplicó la migración en el laboratorio y se comprobaron consultas/escrituras. Una reserva previa sin hora final conserva su valor y bloquea el día de su mesa hasta que se regularice. |
| 06 · AMB-01 | COMPLETADO | El responsable confirmó que el usuario indica la hora. Para cada reserva, el usuario introduce la fecha, la hora de inicio y la hora de fin; la hora de fin es posterior a la de inicio y ambas corresponden al mismo día. `mesaService.js`, `reservaService.js` y el formulario Angular aplican la regla (`04e59dc`, `c85ed42`). RF-05/06/07 y P-01. | La API rechazó un intervalo con inicio y fin iguales y permitió franjas consecutivas. El recorrido en Edge verificó la solicitud de una reserva con las horas ingresadas desde Angular. No se aplica una duración estándar. |
| 07 · INC-01 | COMPLETADO | `mesaModel.js` calcula disponibilidad por intervalo, capacidad y estado operativo; Angular consume `/api/mesas/disponibles` (`04e59dc`, `c85ed42`). RF-05 y P-01/P-06. | Mesa libre incluida, mesa con confirmación solapada excluida, franja consecutiva incluida, capacidad insuficiente excluida. |
| 08 · INC-02 | COMPLETADO | `reservaService.js` bloquea la fila de la mesa al validar y confirmar. Un registro `Pendiente` no ocupa la franja. Una confirmación incompatible devuelve `409`. La creación admite `Idempotency-Key` (`04e59dc`). RF-06/07 y P-01/P-03. | Dos confirmaciones solapadas simultáneas devolvieron un `200` y un `409`. Se confirmó una reserva consecutiva y una cancelada no se pudo confirmar nuevamente. Dos creaciones con la misma clave devolvieron el mismo ID. |
| 09 · INC-03 | COMPLETADO | `config/db.js` comparte una conexión para reserva, pago pendiente e historial. La disponibilidad se deriva de las reservas confirmadas; no se cambia el estado operativo de la mesa para ocupar una franja (`04e59dc`). RF-12, P-06 y S-05. | Un disparador temporal en la base exclusiva de pruebas provocó un error al insertar el historial: las cuentas de reservas, pagos e historial quedaron iguales antes y después. Se comprobó el flujo exitoso por separado. |
| 10 · INC-05 | COMPLETADO | Auth, middleware, roles y propiedad en el backend; sesión iniciada contra la API en Angular. El registro público solo crea clientes. La gestión de personal es de administración (`04e59dc`, `c85ed42`). RF-01/02/03/04 y P-04. | Inicio válido, credenciales inválidas, sin token, token inválido, correo duplicado, acceso a reserva ajena y operación administrativa por cliente. El cliente no obtuvo un rol elevado ni al registrarse ni al editar su perfil. |
| 11 · INC-06 | COMPLETADO | `pagoModel.js` y `pagoService.js` emplean la relación existente `pagos.id_reserva`, con un pago por reserva y monto calculado en el servidor (`92bcaa1`, `04e59dc`). RF-08/12 y P-02. | Pago válido, rechazo a reserva inexistente, monto suministrado por el cliente y método no permitido. La facturación no tiene un módulo ni reglas aprobadas en los archivos de trabajo; la relación directa ya existe en el esquema y en RF-08. |
| 12 · INC-07 | COMPLETADO | `historialModel.js`, `/api/historial` y pantalla Angular consultan operaciones persistidas con actor, entidad, fecha y resultado (`92bcaa1`, `04e59dc`, `c85ed42`). RF-09 y P-06, INV-08. | Crear, confirmar, modificar y cancelar conservan eventos. El registro del pago siguió en el historial después de recargar en Edge. El cliente recibió `403` al consultar el historial administrativo. |
| 13 · INC-08 | COMPLETADO | `/api/pagos` y su pantalla registran una simulación explícita, sin pasarela ni campos de tarjeta. El estado de pago se decide en el servidor (`04e59dc`, `c85ed42`). RF-08 y P-06. | Dos reintentos concurrentes devolvieron el mismo pago y un solo evento; el estado pagado persistió al recargar. El monto conserva la tarifa previa de demostración de 8 por persona. |
| 14 · INC-09 | FUERA DEL ALCANCE ACORDADO | Aplicación móvil excluida por el responsable al confirmar el alcance. | No se modificó ni probó el APK. La guía original exige verificar la integración móvil para declarar LB-1.0. |
| 15 · INC-10 | COMPLETADO | Catálogo y relación de los identificadores abajo; los casos de integración referencian los RF de origen. | Se cotejó el catálogo con la sección 5.1 de `Proyecto_Final_SABORIX.docx`; no se renumeró el Word. Queda para la entrega académica la aprobación de la matriz maestra completa y sus referencias históricas. |
| 16 · Verificación web | COMPLETADO | `backend/test/integracion.test.js`, pruebas de Angular y prueba de navegador (`04e59dc`, `c85ed42`). | Cuatro casos de integración aprobados en PostgreSQL de pruebas, 12 de Angular, compilación con 11 rutas y recorrido en Edge de dos sesiones. No es una verificación formal exhaustiva; no se probó la reapertura de reservas ni el móvil. |

## Catálogo oficial de referencia para las correcciones

Fuente: sección 5.1 de `Proyecto_Final_SABORIX.docx`. Los identificadores `INC` y `AMB` señalan hallazgos, no nuevos requisitos.

| ID original | Requisito | Referencia en la verificación web |
|---|---|---|
| RF-01 | Autenticación | Inicio de sesión y perfil (INC-05). |
| RF-02 | Autorización | Roles y propiedad de reservas/pagos (INC-05). |
| RF-03 | Registro de clientes | Registro único con rol de cliente (INC-05). |
| RF-04 | Gestión de mesas | Administración y estado operativo (INC-04/05). |
| RF-05 | Disponibilidad | Búsqueda por fecha, intervalo y capacidad (AMB-01, INC-01). |
| RF-06 | Gestión de reservas | Creación, modificación, confirmación y cancelación (INC-02/03/04/05). |
| RF-07 | Prevención de solapamientos | Intervalos adyacentes y concurrencia (AMB-01, INC-02). |
| RF-08 | Pagos | Relación con reserva, validación e idempotencia (INC-06/08). |
| RF-09 | Historial | Auditoría persistente (INC-07). |
| RF-10 | Estadísticas | La pantalla existente sigue identificada como demostración; sus cifras no se verificaron como métricas operativas. |
| RF-11 | Validaciones | Fechas, intervalos, capacidad y métodos en el servidor. |
| RF-12 | Integridad transaccional | Asociación reserva/pago, historial y reversión (INC-03/04/06). |
| RF-13 | Trazabilidad | Este registro vincula hallazgos, requisitos, commits y pruebas (INC-10). |
| RF-14 | Gestión de errores | Respuestas controladas para datos inválidos, falta de acceso, conflicto y fallos transaccionales. |

## Evidencias

- **PostgreSQL/API:** `backend/test/integracion.test.js`. Para ejecutar `npm test` en `backend/`, define `PG_HOST=127.0.0.1`, `PG_PORT=55432` y `PG_DATABASE=saborix_ci_<número>` en el entorno, usando una base nueva y exclusiva con el esquema y la migración. El ejecutor rechaza el nombre de la base de demostración. El resultado se conservó en el registro local de pruebas de la API.
- **Angular:** `npm test -- --watch=false` (12 aprobadas) y `npm run build` (11 rutas prerenderizadas). Los registros se conservaron en el expediente local. La compilación mantiene la advertencia de presupuesto: aproximadamente 583 kB frente a 500 kB. Se comprobó además el servidor Angular compilado: `GET /login` devolvió `200`, y `/api/auth/profile` devolvió `401` en JSON sin sesión.
- **Navegador:** Microsoft Edge sin interfaz, con dos sesiones separadas sobre `http://localhost:4200`. Prueba real de registro, búsqueda, solicitud, confirmación del personal, pago, recarga, cancelación y lectura persistente del historial. El registro de laboratorio de la reserva `2` quedó **Cancelada** y conserva un pago **simulado** y su auditoría.
- **Servicios activos:** API y PostgreSQL en escucha local; Angular accesible en `http://localhost:4200`. Esta versión se probó en la rama de correcciones web y no se declaró LB-1.0.
