# SABORIX — Registro de la etapa A

**Fecha de verificación:** 30 de diciembre de 2026 · **Entorno:** Windows local

## Paso 01 — Revisar y organizar los archivos · COMPLETADO

**Actividad.** Se revisó `../Proyecto_Final_SABORIX.docx`, en particular las fases 4 y 5 y «PARTE DE YORDI». La fase 4 documenta `F4-ESP-01` a `F4-ESP-03`, `INC-01` a `INC-10` y `AMB-01`. La fase 5 modela estados y transiciones en UML/PlantUML y define las propiedades `P-01` a `P-06`. La sección de Yordi asigna las correcciones web y móvil, y la documentación de las fases 6, 7 y 8.

| Archivo o carpeta | Resultado |
|---|---|
| `../Proyecto saborix.zip` | Contiene `backend (2).zip`, `saborix-frontend1.zip` y, dentro de la carpeta exterior `saborix-frontend1/`, copias sueltas `backend/` y `saborix-frontend1/`, documentación `docs/ingenieria/` de las fases 1 a 3 y el APK. |
| `../BD_Saborix.txt` y `../Usuarios.txt` | Están junto al ZIP. El primero contiene esquema y datos originales; el segundo se conservó fuera de la copia de trabajo. |
| `SABORIX_Buffet_Estaciones.apk` | Localizado dentro del ZIP principal. No se encontró un proyecto fuente móvil en los archivos entregados. |
| `backend/` y `saborix-frontend1/` | Se extrajeron las copias sueltas, confirmadas por el responsable como base oficial. Las copias de los ZIP internos se extrajeron a `%LOCALAPPDATA%\Temp\opencode\saborix-etapa-a-zip`. Se excluyeron dependencias empacadas, cachés y las configuraciones `.env` originales. |

**Verificación.** Comparación byte a byte excluyendo dependencias, cachés y compilados:

- Backend: 28 archivos por copia; 16 idénticos, 12 diferentes, sin archivos exclusivos. Difieren `.env`, `controllers/reservaController.js`, `middleware/authMiddleware.js`, `models/{mesa,reserva,user}Model.js`, `routes/{auth,menu,pago,reserva}Routes.js` y `services/{auth,mesa}Service.js` bajo `backend/src/` para los archivos de código. Hay cambios funcionales en las exportaciones del middleware y en la consulta de usuarios.
- Angular: 73 archivos por copia; 72 idénticos. Solo cambia el formato de `src/app/components/disponibilidad-mesas/disponibilidad-mesas.html`. Los manifiestos y lockfiles de ambos proyectos coinciden entre copias. No se encontró historial `.git` en el paquete.

**Archivos y evidencia.** Copias extraídas en las rutas indicadas; los archivos de entrada se conservaron. SHA-256 de `Proyecto saborix.zip`: `5a924bcde93b2bc11f6a978440222ddd126eb818be5b4c21d88a4307b262cb58`. **Commit:** ninguno.

**Decisión de alcance.** El responsable confirmó la copia suelta e indicó que no se trabajará en la aplicación móvil. No se verificó `INC-09`; si la integración móvil sigue siendo obligatoria para la entrega académica, la guía mantiene ese requisito para establecer LB-1.0.

## Paso 02 — Preparar herramientas y base de datos · COMPLETADO

**Actividad y archivos.** Se verificaron Node.js `24.14.1`, npm `11.19.0`, Git `2.52.0.windows.1` y PostgreSQL `18.3`. Se revisaron los `package.json` y `package-lock.json` de backend y frontend. Se creó un clúster de laboratorio separado, con autenticación SCRAM y escucha en `127.0.0.1:55432`; la base es `saborix_etapa_a`. El servicio PostgreSQL existente en el puerto `5432` no se usó. `database/schema.sql` conserva los diez `CREATE TABLE` del archivo original. Se omitieron la creación de la base original y sus `INSERT`; tampoco se importó `Usuarios.txt`. Se configuró `backend/.env` con credenciales generadas para laboratorio y se añadió `backend/.env.example` con los campos secretos vacíos.

**Pruebas y resultados.** `npm ci --no-audit --no-fund` instaló 127 paquetes en cada backend y 486 en cada frontend, sin alterar los lockfiles. npm advirtió de scripts de instalación de `bcrypt` y paquetes de construcción de Angular que no figuran en `allowScripts`; el arranque y la compilación se comprobaron después. `psql -v ON_ERROR_STOP=1 --single-transaction -f database/schema.sql` creó las diez tablas en `saborix_etapa_a`; la consulta de control dio diez tablas públicas. Después del diagnóstico, `usuarios`, `mesas`, `reservas` y `pagos` seguían con cero filas.

**Evidencia.** `database/schema.sql`, `backend/.env.example` y clúster local en `%LOCALAPPDATA%\Temp\opencode\saborix-etapa-a-pg`. **Commit:** ninguno. **Pendientes del paso:** ninguno.

## Paso 03 — Ejecutar y diagnosticar el estado inicial · COMPLETADO

| Prueba | Copia suelta | ZIP interno |
|---|---|---|
| `node --check` sobre `backend/src/**/*.js` | Sin errores sintácticos detectados | Sin errores sintácticos detectados |
| Backend: `npm run dev` | Arranca en `3000`, conecta a PostgreSQL y `GET /` da `200` | No escucha en el puerto de prueba `3001`: `TypeError: argument handler must be a function` en `src/routes/mesaRoutes.js:13`. `mesaRoutes` espera exportaciones que su middleware no ofrece. |
| Registro y acceso a la API con datos sintéticos | `POST /api/auth/register` da `400`; `POST /api/auth/login` da `401`. El modelo de usuarios consulta `roles`, ausente en el esquema entregado, y espera campos de usuario distintos a los del esquema. | Sin prueba funcional porque el backend no arranca. |
| Mesas, disponibilidad y reservas | `GET /api/mesas`, `/api/mesas/disponibles` y `/api/reservas` dan `401` sin sesión. No se pudo validar el flujo autenticado. El modelo de reservas usa `id_usuario` y `observacion`, mientras el esquema usa `id_cliente` y no tiene `observacion`. | Sin prueba funcional. |
| Pagos y productos | `GET /api/pagos` y `/api/productos` dan `404`; las rutas no se montan en `src/server.js`. | Sin prueba funcional. |
| Angular: `npm start` | Sirve la aplicación en `4200`. `login`, `registro`, `disponibilidad-mesas`, `reservas`, `pagos` e `historial` devolvieron `200` con la estructura inicial de Angular. | Mismo resultado en el puerto de prueba `4201`. |
| Angular: `npm run build` | Compila y prerenderiza 11 rutas. Advertencia: el paquete inicial mide `539,99 kB`, frente al presupuesto de `500 kB`. | Mismo resultado. |
| Angular: `npm test -- --watch=false` | Falla antes de ejecutar casos: `TS2688`, no encuentra los tipos de Jasmine. | Mismo resultado. |

**Archivos y evidencia.** El código de la aplicación se probó tal como llegó. Los registros de arranque están en `%LOCALAPPDATA%\Temp\opencode\saborix-etapa-a-evidencia` (`suelta-api.log`, `suelta-web.log`, `zip-api.log`, `zip-web.log`). Las respuestas HTTP de Angular acreditan que sirve las rutas; no demuestran que los flujos funcionen. **Commit:** ninguno.

**Pendientes.** Reservar para `INC-04` la alineación del backend y el esquema; para `INC-05`, la verificación de autenticación. Quedan sin verificar los flujos autenticados y la persistencia de pagos e historial. Registrar el fallo de la configuración de pruebas Angular para corregirlo antes de la verificación de la etapa B.

## Paso 04 — Preparar el repositorio Git inicial · COMPLETADO

**Actividad y archivos.** Se inicializó Git local en `SABORIX-trabajo/` con `main` como rama inicial y se añadió `.gitignore`. Se creó el repositorio privado [`yordib26/saborix`](https://github.com/yordib26/saborix) en la cuenta nueva y se conectó como `origin`. En `backend/hash.js` se sustituyó la contraseña literal por la variable local `SABORIX_HASH_PASSWORD`. En Angular se retiraron las cuentas con contraseñas precargadas de `auth.service.ts`; el registro local sigue disponible. Se utilizaron ejemplos sintéticos en `reserva.service.ts`, `usuarios.ts`, `historial.ts` y los formularios de acceso y disponibilidad. El texto de transferencia de `pagos.html` ya no muestra un número de cuenta.

**Pruebas y resultados.** `git status`, `git check-ignore`, `git ls-files --others --exclude-standard` y `git remote` confirmaron que se excluyen `.env`, dependencias, cachés, compilados, APK y archivos originales de datos, mientras `backend/.env.example` se puede versionar. Tras el saneamiento, `npm run build` compiló Angular (11 rutas prerenderizadas; se mantiene la advertencia de tamaño). Se verificó que el script de hash rechaza la variable ausente y genera un hash válido cuando recibe un valor de prueba. Si los secretos de los archivos originales se usaron fuera de demostración, sus responsables deben rotarlos.

**Evidencia:** `SABORIX-trabajo/.git/` y `SABORIX-trabajo/.gitignore`. Se revisaron los 104 archivos del primer commit, sin coincidencias con las credenciales originales comprobadas ni archivos excluidos. Se publicó `main` y se verificó mediante la API de GitHub que su commit coincidía con el local.

**Commit inicial:** [`6d42214a00670f5ea8835e1256c8d084f8a19e68`](https://github.com/yordib26/saborix/commit/6d42214a00670f5ea8835e1256c8d084f8a19e68) — `chore: importar proyecto SABORIX inicial`. Autor confirmado: Yordi Saúl Benites Campoverde, con el correo `noreply` de la cuenta nueva.

**Acceso confirmado.** El responsable pidió mantener el repositorio privado por ahora. Se verificó que no hay colaboradores directos aparte del propietario ni invitaciones pendientes.

**Pendientes del paso:** ninguno. Crear `develop` solo si el equipo lo necesita y usar ramas `feature/ID-descripcion` y `hotfix/ID` al abrir los cambios correspondientes. El commit inicial no equivale a LB-1.0.
