# Resultados técnicos de la revisión

Ejecución realizada el 18/12/2026 en un entorno temporal, con Node.js 24.24.0, Prisma 7.10.1 y una instancia PostgreSQL aislada para pruebas. No se usó la base de datos personal ni el .env original.

| Comprobación | Resultado observado |
|---|---|
| Migraciones de Prisma | 2 aplicadas correctamente |
| Seed de demostración | 2 ejecuciones consecutivas; conteos idénticos |
| TypeScript (typecheck) | Sin errores |
| Tests unitarios Zod | 4 pruebas, 4 superadas |
| Test integral contra PostgreSQL y HTTP real | 1 flujo, superado (incluye validación, RBAC, propiedad, CHECK y código 500 por simulación de fallo de configuración) |
| Colección Postman ejecutada con Newman | 63 peticiones, 124 aserciones; 0 fallos |

Conteos de la base recién sembrada:

| Tabla | Registros |
|---|---:|
| rol | 2 |
| usuario | 10 |
| juego | 10 |
| edicion | 10 |
| carta | 20 |
| fuente_precio | 10 (Cardmarket + 9 pruebas inactivas) |
| precio_historico | 60 |
| seguimiento | 10 |
| alerta | 10 |

Las violaciones de restricciones (precios negativos, umbrales nulos, condición no permitida), duplicados y conflictos de integridad se comprobaron expresamente. Los mensajes de error del motor durante estas pruebas eran intencionados.

Estos resultados acreditan la comprobación técnica de esta copia en el entorno de revisión. No son capturas de Postman en el ordenador del alumno ni evidencias de GitHub. Por ello, hay que reproducir las pruebas en el entorno local y realizar las capturas requeridas antes de preparar el PDF.
