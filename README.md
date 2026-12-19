# TCG Price Tracker

Aplicación web para consultar cartas coleccionables, seguir su evolución de precios históricos y configurar alertas de umbral. El MVP utiliza **Cardmarket como única fuente de precios operativa**, con registro manual de las consultas. No descarga precios ni comprueba disponibilidad en tiempo real.

**Autor:** Jesús Diego Fernández Diez · 2.º DAW Virtual · CIFP Avilés · Curso 2026/2027 · Proyecto Intermodular (0379).

- [Repositorio](https://github.com/JDFD9/daw-proyecto-tcg-price-tracker)
- [Tablero Kanban de GitHub Projects](https://github.com/users/JDFD9/projects/2)
- [Anteproyecto](Anteproyecto.md)
- [DER 3FN](docs/der.md) y [diccionario de datos](docs/diccionario_datos.md)
- [Catálogo de endpoints](docs/api/endpoints.md)
- [Colección Postman](docs/api/TCG_Price_Tracker_Hito2.postman_collection.json)
- [Plan de recuperación del Kanban](docs/KANBAN_RECUPERACION.md)
- [Resultados de las pruebas](docs/RESULTADOS_PRUEBAS.md)
- [Guía de recuperación y evidencias](docs/RECUPERACION_HITO2.md)

## Funcionalidades actuales del backend

- Público: registro, inicio de sesión, consulta y búsqueda de catálogo, ediciones, juegos e histórico.
- Usuario registrado: gestión de seguimientos propios y alertas propias, consulta de avisos y marcado como leído.
- Administrador: CRUD de juegos, ediciones, cartas y precios; consulta de usuarios, roles, fuentes y alertas, y activación/desactivación de usuarios.
- PostgreSQL con nueve tablas, relaciones 1:N y M:N, migraciones y seed idempotente para demostración.
- JWT Bearer, bcrypt (coste 12), Zod, comprobación de propiedad y errores Problem Details.
- Alertas internas: al introducir un nuevo precio que sea el más reciente y cumpla el umbral, se genera un aviso pendiente. No hay envío por correo ni monitorización externa.

## Stack técnico

Node.js (22.12 o posterior; recomendado 24 LTS), TypeScript, Express 5, Prisma 7, PostgreSQL, Zod, bcrypt y JWT. Frontend previsto: React (Hito 3; todavía no incluido).

## Configuración en Windows (PowerShell)

1. Instala Node.js y PostgreSQL. Crea una base de datos de desarrollo llamada tcg_price_tracker en pgAdmin.
2. Desde la raíz del repositorio:

    cd backend
    npm ci
    # Solo si no existe un .env local:
    Copy-Item .env.example .env

3. Edita backend/.env: indica la URL exacta de tu PostgreSQL (usuario, contraseña, puerto y nombre de BD), el origen del frontend y un secreto JWT aleatorio de al menos 32 caracteres. Para generar uno:

    node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

4. Ejecuta las migraciones, genera el cliente, carga los datos ficticios y arranca el servidor:

    npm run db:migrate
    npm run generate
    npm run db:seed
    npm run dev

No uses una base de producción para el seed. No publiques .env, contraseñas reales ni secretos JWT.

API de desarrollo: http://localhost:3000/api/health

## Datos de demostración

En una base vacía, el seed crea 2 roles, 10 usuarios, 10 juegos, 10 ediciones, 20 cartas, 10 fuentes (1 operativa y 9 ficticias inactivas), 60 precios históricos sintéticos, 10 seguimientos y 10 alertas. Los datos con prefijo DEMO y los importes son ficticios, no cotizaciones reales de Cardmarket. Las fuentes inactivas son registros de prueba para completar el catálogo; no se pueden usar para guardar precios mediante la API.

| Rol | Usuario de prueba | Contraseña de prueba |
|---|---|---|
| Admin | admin@cifpaviles.es | Admin1234! |
| Usuario | user1@cifpaviles.es | User1234! |
| Usuario | user2@cifpaviles.es | User1234! |

Únicamente para desarrollo. El seed no restablece la contraseña de cuentas ya existentes.
## Reconstrucción de la base de datos de pruebas

El proyecto dispone de un comando único para reconstruir
la persistencia mediante Prisma Migrate y Seeders.

En PostgreSQL debe existir previamente una base de datos
llamada `tcg_price_tracker_reset_test`.

Desde la carpeta backend, en PowerShell:

```powershell
$env:NODE_ENV = "development"
$env:SEED_DEMO = "true"
npm.cmd run db:reset
```

El comando:

1. Reconstruye la base de datos de pruebas.
2. Aplica las migraciones de Prisma.
3. Genera el cliente Prisma.
4. Ejecuta el seeder de demostración.
5. Genera los 142 registros iniciales.

Por seguridad, solamente opera sobre la base de pruebas
local y no modifica la base de datos habitual del proyecto.

No debe utilizarse con datos de producción.

## Pruebas

    npm run typecheck
    npm test
    # Solo en una BD de prueba dedicada, migrada y sembrada:
    npm run test:integration

Importa la colección de Postman, selecciona el entorno adjunto y ejecuta los casos en orden con Runner. Los ID y tokens se guardan automáticamente. El frontend debe leer el campo data del JSON (envoltorio { "data": ... }); los errores usan application/problem+json. Los DELETE exitosos devuelven 204 sin cuerpo.

## Flujo de Git

main es la rama protegida de producción; develop integra las funcionalidades. Crear ramas feature/*, usar Conventional Commits y Pull Requests hacia develop; no modificar ni borrar tags históricos. El tablero deberá reflejar el progreso real y los milestones Hito 2 / Hito 3. La URL del Project debe añadirse cuando se copie desde GitHub.

> Estado: backend del Hito 2 completado e integrado en develop. Migraciones y seeders verificados, 124 comprobaciones de Postman superadas sin fallos y tablero Kanban actualizado. Frontend pendiente de desarrollo en el Hito 3.
