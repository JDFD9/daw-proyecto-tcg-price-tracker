# Recuperación del Hito 2 — pasos pendientes y evidencias

## 1. Integrar la corrección sin perder la historia Git

No sustituir toda la carpeta original ni borrar .git. En el repositorio local original, comprueba los cambios antes de continuar:

    git status
    git fetch origin --prune
    git branch -a
    git switch develop

Si develop no existe localmente, usar en su lugar:

    git switch -c develop --track origin/develop

Actualizar develop si el directorio de trabajo está limpio:

    git pull --ff-only origin develop
    git switch -c feature/recuperacion-hito2

Extraer el ZIP corregido en una carpeta separada y copiar su contenido sobre el repositorio original. No copiar ni modificar el .env real, ni borrar .git. El archivo backend/prisma7.config.ts original debe eliminarse con git rm backend/prisma7.config.ts porque ha sido sustituido por backend/prisma.config.ts. No cambiar las migraciones ya aplicadas. El ZIP no contiene .git ni node_modules.

Confirmar con git status antes de crear commits. Agrupar cambios por propósito (sin incluir secretos):

    git add backend
    git commit -m "feat(backend): complete REST API and database validation"
    git add README.md Anteproyecto.md docs .gitignore
    git commit -m "docs: update recovery documentation and Postman tests"
    git push -u origin feature/recuperacion-hito2

Crear desde GitHub un Pull Request hacia develop. Comprobar pruebas antes de fusionar. Después seguir el flujo del módulo y etiquetar la revisión sin sobreescribir el tag del Hito 1 ni el de Hito 2 original. No asignar una etiqueta de entrega hasta confirmar los cambios y la indicación del profesor.

Ramas patch: revisar el estado de cada PR y sus commits. Solo si está fusionada y no tiene trabajo pendiente, eliminar esa rama temporal en GitHub. No eliminar main ni develop; no forzar push sobre la historia.

## 2. Ejecutar localmente

Seguir README.md y comprobar que el .env incluye SEED_DEMO=true (solo desarrollo). Usar una nueva BD de pruebas si hay datos valiosos. Si la migración existente en tu PostgreSQL tiene un estado diferente, no ejecutar migrate reset: revisar el mensaje primero. Repetir el seed debe producir conteos estables. El ZIP original contenía un .env real: cambiar los secretos si se han compartido o publicado, y mantenerlo fuera de Git.

## 3. Capturas que hay que realizar, no fabricar

- Terminal de VS Code legible: npm run db:migrate, npm run db:seed con tabla de conteos y npm run typecheck.
- Postman, pantalla completa con método, URL, petición, cabeceras pertinentes (token oculto), código y respuesta:
  - Login admin: 200.
  - Registro válido: 201.
  - Crear juego y precio: 201.
  - Consulta cartas e histórico: 200.
  - JSON mal formado: 400.
  - Sin token: 401.
  - Usuario normal intentando crear juego: 403.
  - Acceso a alerta ajena: 403.
  - Carta inexistente: 404.
  - Seguimiento duplicado: 409.
  - Alerta con umbral 0 y precio negativo: 422.
- Runner de la colección, resultado de todas las aserciones. Exportar colección/entorno, sin token real.
- Capturas claras del tablero: columnas, tarjetas con descripción, criterios, etiquetas y milestones.
- Evidencias Git: rama feature, PR fusionado, commits Conventional y tag/commit definitivo.

## 4. Estructura del PDF de recuperación

Preparar el archivo Hito2_Backend_DB_Fernandez_Diez_Jesus_Diego.pdf solo después de disponer de las evidencias reales. Usar portada de página completa, índice paginado y texto legible (11–12 pt). Incluir autor, centro, módulo y curso, URL del repositorio, tablero y commit/tag; DER y diccionario; catálogo de endpoints; evidencias numeradas explicando qué prueban; fragmentos de middleware y bcrypt; conclusión y limitaciones.

No afirmar que se ha actualizado GitHub hasta que aparezcan los cambios en el repositorio remoto. No afirmar que Postman se ha ejecutado en tu ordenador antes de hacerlo. El frontend todavía no forma parte de este ZIP.
