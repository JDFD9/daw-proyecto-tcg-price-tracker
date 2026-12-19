# Actualización del tablero GitHub Projects

Editar las tarjetas existentes; no recrearlas si ya corresponden a estas HU. Cada issue debe incluir la historia, criterios de aceptación (casillas Markdown), etiquetas y milestone. Usar los milestones reales del repositorio Hito 2 y Hito 3; no dejar estas tareas en Hito 1.

Estados: mover a In Progress mientras se verifica localmente o se integra en develop. Done solo tras verificar, completar evidencias y fusionar el PR. Para tareas aún no iniciadas, usar Product Backlog o la columna Sprint correspondiente. No se ha modificado el tablero remoto desde este archivo.

## HU-01 — Registro e inicio de sesión
**Etiquetas:** backend, security · **Milestone:** Hito 2

Como visitante, quiero registrarme e iniciar sesión para acceder a las funciones personales de la aplicación.

- [ ] Registro válido devuelve 201 y asigna siempre el rol user.
- [ ] Correo duplicado devuelve 409; petición no válida devuelve 422.
- [ ] Contraseña almacenada mediante bcrypt con coste 12.
- [ ] Login válido devuelve JWT; credenciales o token inválidos devuelven 401.
- [ ] Un usuario normal no puede entrar en el área admin (403).
- [ ] Evidencia Postman asociada y PR integrado en develop.

## HU-02 — Catálogo de cartas
**Etiquetas:** backend, database · **Milestone:** Hito 2

Como usuario, quiero consultar el catálogo de cartas para localizar las que me interesan.

- [ ] Se muestran cartas, ediciones y juegos.
- [ ] Se obtiene el detalle por ID; si no existe devuelve 404.
- [ ] Admin puede crear, modificar y borrar juegos, ediciones y cartas.
- [ ] Público y usuarios sin rol admin no pueden modificar catálogo.
- [ ] Seed contiene al menos 10 juegos, 10 ediciones y 20 cartas.
- [ ] Se prueba el conflicto de integridad referencial (409).

## HU-03 — Fuente y registro de precios
**Etiquetas:** backend, database · **Milestone:** Hito 2

Como administrador, quiero registrar manualmente precios consultados en Cardmarket para conservar un histórico fiable.

- [ ] La única fuente operativa es Cardmarket.
- [ ] Admin crea, modifica y elimina precios.
- [ ] Cada precio se asocia a carta, fuente, fecha, EUR y enlace.
- [ ] Zod y CHECK impiden importes negativos.
- [ ] El seed contiene 60 registros sintéticos, identificados como demostración.
- [ ] Se documenta que el precio no es información en tiempo real.

## HU-04 — Búsqueda y filtrado
**Etiquetas:** frontend, backend · **Milestone:** Hito 3

Como usuario, quiero buscar y filtrar cartas para localizar rápidamente los resultados que necesito.

- [ ] La API permite buscar por nombre y filtrar por juego y edición.
- [ ] La interfaz consume la API y permite combinar filtros.
- [ ] Se representa estado de carga, error y ausencia de resultados.
- [ ] Se comprueba que los filtros sean utilizables también en móvil.

## HU-05 — Seguimiento personal
**Etiquetas:** backend, security · **Milestone:** Hito 2

Como usuario registrado, quiero seguir y retirar cartas de mi lista personal para controlar aquellas que me interesan.

- [ ] Se permite listar, crear, modificar notificaciones y eliminar seguimientos propios.
- [ ] El par usuario/carta es único.
- [ ] Duplicado devuelve 409.
- [ ] Sin sesión devuelve 401 y acceder a seguimiento ajeno devuelve 403.
- [ ] M:N incluye fecha de alta y notificaciones_activas.
- [ ] Se valida mediante Postman.

## HU-06 — Histórico de precios
**Etiquetas:** backend, database · **Milestone:** Hito 2

Como visitante, quiero consultar el histórico de una carta para conocer la evolución de su precio registrado.

- [ ] Se puede consultar el historial de cualquier carta válida.
- [ ] Se devuelve importe, fecha y fuente.
- [ ] Los registros se ordenan cronológicamente.
- [ ] Una carta sin registros devuelve lista vacía, una inexistente 404.
- [ ] El frontend posterior podrá representar los datos en un gráfico.

## HU-07 — Alertas de precio
**Etiquetas:** backend, security · **Milestone:** Hito 2

Como usuario registrado, quiero configurar alertas por umbral para identificar cuándo una carta alcanza el precio que me interesa.

- [ ] Se permite crear, listar, editar y borrar alertas propias.
- [ ] El umbral debe ser positivo; un valor incorrecto devuelve 422.
- [ ] El usuario no puede gestionar alertas ajenas (403).
- [ ] Cuando se registra un nuevo último precio que cumple el umbral, se genera aviso pendiente.
- [ ] Se puede marcar el aviso como consultado y volver a generar otro aviso.
- [ ] Se prueban las condiciones y permisos con Postman.

## HU-08 — Consulta de avisos y disponibilidad registrada
**Etiquetas:** frontend, backend · **Milestone:** Hito 3

Como usuario, quiero consultar el estado de mis cartas y avisos para conocer los datos registrados.

- [ ] La interfaz muestra avisos pendientes, consultados y no activados.
- [ ] Se muestra la última fecha de consulta registrada, no disponibilidad en tiempo real.
- [ ] Se permite marcar avisos como leídos y gestionar sus alertas.
- [ ] Admin puede supervisar alertas sin acceder a rutas personales ajenas.
- [ ] La interfaz distingue carga, errores y datos vacíos.

## Issues adicionales recomendadas

### Recuperación Hito 2: migraciones, seed y pruebas
**Etiquetas:** database, testing · **Milestone:** Hito 2
- [ ] Migrar BD de prueba sin errores; verificar conteos y restricciones.
- [ ] Ejecutar tests automatizados y colección de Postman.
- [ ] Capturar resultados válidos y 400/401/403/404/409/422.

### Recuperación Hito 2: documentación y Git
**Etiquetas:** documentation, devops · **Milestone:** Hito 2
- [ ] Actualizar README, enlaces, DER y diccionario de datos.
- [ ] Desarrollar en feature/*, PR a develop y revisar ramas patch ya fusionadas.
- [ ] PDF con portada, índice, apartados técnicos y capturas reales a tamaño legible.
- [ ] Tag/release de recuperación según indique el profesor.

### Desarrollo de la interfaz y conexión API
**Etiquetas:** frontend · **Milestone:** Hito 3
- [ ] Definir rutas, navegación, catálogo, registro, login y panel personal.
- [ ] Consumir endpoints con token Bearer y gestionar roles.
- [ ] Aplicar requisitos oficiales del Hito 3 cuando se disponga del enunciado.
