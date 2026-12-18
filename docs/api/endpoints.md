# Catálogo API REST — Recuperación Hito 2

Base URL local: http://localhost:3000/api. El rol Público no tiene cuenta; Usuario y Admin presentan Authorization: Bearer TOKEN. Los recursos personales se limitan a su propietario (incluido un administrador cuando utiliza la ruta personal). La supervisión administrativa tiene una ruta separada.

Todos los éxitos salvo 204 tienen el formato { "data": resultado }. Los identificadores BIGINT y cantidades Decimal se representan como cadenas JSON; las fechas se devuelven en ISO 8601. Los PUT aceptan actualización parcial validada; los campos omitidos no se modifican. Las respuestas de borrado son 204 sin cuerpo.

## Autenticación

| Método | Ruta | Entrada | Respuesta | Acceso |
|---|---|---|---|---|
| GET | /health | — | 200 status, message | Público |
| POST | /auth/register | nombre, email, password | 201 id, nombre, email, rol user | Público |
| POST | /auth/login | email, password | 200 token, usuario | Público |
| GET | /auth/me | Bearer | 200 id, rol | Autenticado |
| GET | /auth/admin | Bearer | 200 mensaje | Admin |

## Catálogos

| Método | Ruta | Entrada | Respuesta | Acceso |
|---|---|---|---|---|
| GET | /juegos | — | 200 lista de juegos | Público |
| GET | /juegos/:id | id | 200 juego | Público |
| POST | /juegos | nombre, descripcion opcional | 201 juego | Admin |
| PUT | /juegos/:id | id, campos de juego | 200 juego | Admin |
| DELETE | /juegos/:id | id | 204 | Admin |
| GET | /ediciones | id_juego opcional | 200 lista de ediciones | Público |
| GET | /ediciones/:id | id | 200 edición y juego | Público |
| POST | /ediciones | id_juego, codigo, nombre, fecha_lanzamiento opcional (AAAA-MM-DD) | 201 edición | Admin |
| PUT | /ediciones/:id | id, campos de edición | 200 edición | Admin |
| DELETE | /ediciones/:id | id | 204 | Admin |
| GET | /cartas | q, id_juego, id_edicion opcionales | 200 lista de cartas, edición y juego | Público |
| GET | /cartas/:id | id | 200 carta, edición y juego | Público |
| POST | /cartas | id_edicion, nombre, numero_coleccionista, rareza, acabado (últimos tres opcionales) | 201 carta | Admin |
| PUT | /cartas/:id | id, campos de carta | 200 carta | Admin |
| DELETE | /cartas/:id | id | 204 | Admin |
| GET | /fuentes | — | 200 fuentes activas | Público |
| GET | /fuentes/todas | — | 200 fuentes activas e inactivas | Admin |

## Precios

| Método | Ruta | Entrada | Respuesta | Acceso |
|---|---|---|---|---|
| GET | /cartas/:id/precios | id carta | 200 historial ordenado (vacío si sin precios) | Público |
| GET | /precios | id_carta opcional | 200 lista de precios y fuente | Público |
| GET | /precios/:id | id precio | 200 precio y fuente | Público |
| POST | /precios | id_carta, id_fuente, precio, url_referencia, moneda EUR y fecha_registro ISO opcionales | 201 precio; comprueba alertas si es el último | Admin |
| PUT | /precios/:id | id, campos de precio | 200 precio corregido | Admin |
| DELETE | /precios/:id | id | 204 | Admin |

## Seguimientos y alertas

| Método | Ruta | Entrada | Respuesta | Acceso |
|---|---|---|---|---|
| GET | /seguimientos | — | 200 seguimientos propios | Autenticado |
| GET | /seguimientos/mis-seguimientos | — | 200 seguimientos propios (alias) | Autenticado |
| POST | /seguimientos | id_carta, notificaciones_activas opcional | 201 seguimiento | Autenticado |
| PUT | /seguimientos/:id | id, notificaciones_activas | 200 seguimiento | Propietario |
| DELETE | /seguimientos/:id | id | 204 | Propietario |
| GET | /alertas | — | 200 alertas propias y estado | Autenticado |
| GET | /alertas/todas | — | 200 alertas de todos | Admin |
| GET | /alertas/:id | id | 200 alerta y estado | Propietario |
| POST | /alertas | id_carta, precio_objetivo, tipo_condicion MENOR_IGUAL y activa opcionales | 201 alerta | Autenticado |
| PUT | /alertas/:id | id, precio_objetivo, tipo_condicion o activa | 200 alerta | Propietario |
| PATCH | /alertas/:id/lectura | id | 200 alerta consultada | Propietario |
| DELETE | /alertas/:id | id | 204 | Propietario |

## Usuarios y roles

| Método | Ruta | Entrada | Respuesta | Acceso |
|---|---|---|---|---|
| GET | /usuarios | — | 200 lista de usuarios sin password_hash | Admin |
| PATCH | /usuarios/:id/activo | id, activo booleano | 200 usuario | Admin |
| GET | /roles | — | 200 roles | Admin |

## Ejemplos

Registro:

    POST /api/auth/register
    {"nombre":"Usuario prueba","email":"prueba@example.com","password":"DemoTest123!"}

    HTTP 201
    {"data":{"id":"11","nombre":"Usuario prueba","email":"prueba@example.com","rol":"user"}}

Crear alerta:

    POST /api/alertas
    Authorization: Bearer TOKEN
    {"id_carta":"1","precio_objetivo":"5.00"}

    HTTP 201
    {"data":{"id_alerta":"11","id_usuario":"11","id_carta":"1","precio_objetivo":"5","tipo_condicion":"MENOR_IGUAL","activa":true,"fecha_creacion":"2026-12-18T12:00:00.000Z","ultima_notificacion":null,"fecha_lectura":null,"estado":"SIN_ACTIVAR"}}

Error por datos incorrectos (formato de ejemplo; el mensaje de Zod puede variar):

    HTTP 422
    Content-Type: application/problem+json
    {"type":"about:blank","title":"Unprocessable Content","status":422,"detail":"Los datos no cumplen las reglas de validación.","instance":"/api/alertas","errors":[{"campo":"precio_objetivo","mensaje":"El precio objetivo debe ser positivo"}]}

## Códigos HTTP

| Estado | Significado |
|---|---|
| 200 | Consulta o actualización correcta |
| 201 | Recurso creado |
| 204 | Eliminación correcta sin cuerpo |
| 400 | JSON mal formado |
| 401 | Falta token, credenciales incorrectas, cuenta inactiva o token inválido |
| 403 | Usuario autenticado sin permisos o recurso ajeno |
| 404 | Ruta/recurso inexistente |
| 409 | Duplicado o conflicto de integridad referencial |
| 413 | Cuerpo mayor que el límite permitido |
| 422 | Datos inválidos o incumplimiento de restricción |
| 500 | Error interno no esperado; mensaje genérico, detalle en log local |

La colección Postman adjunta contiene casos secuenciales con aserciones de estado y formato. Los tests TypeScript incluyen la validación Zod, el flujo de integración, propiedad y comprobación directa de restricciones SQL. No existe una ruta deliberada que provoque 500.
