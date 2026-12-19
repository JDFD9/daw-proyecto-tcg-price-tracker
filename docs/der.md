# Diagrama Entidad-Relación (DER) — TCG Price Tracker

Este documento describe el modelo relacional implementado en
TCG Price Tracker mediante PostgreSQL y Prisma ORM.

## 1. Diagrama entidad-relación

```mermaid
erDiagram
    ROL ||--o{ USUARIO : asigna
    JUEGO ||--o{ EDICION : contiene
    EDICION ||--o{ CARTA : incluye
    USUARIO ||--o{ SEGUIMIENTO : crea
    CARTA ||--o{ SEGUIMIENTO : es_seguida
    USUARIO ||--o{ ALERTA : configura
    CARTA ||--o{ ALERTA : recibe
    CARTA ||--o{ PRECIO_HISTORICO : registra
    FUENTE_PRECIO ||--o{ PRECIO_HISTORICO : proporciona

    ROL {
        BIGINT id_rol PK
        VARCHAR(30) nombre UK
        VARCHAR(150) descripcion
    }

    USUARIO {
        BIGINT id_usuario PK
        BIGINT id_rol FK
        VARCHAR(80) nombre
        VARCHAR(160) email UK
        VARCHAR(255) password_hash
        TIMESTAMPTZ fecha_creacion
        BOOLEAN activo
    }

    JUEGO {
        BIGINT id_juego PK
        VARCHAR(80) nombre UK
        TEXT descripcion
    }

    EDICION {
        BIGINT id_edicion PK
        BIGINT id_juego FK
        VARCHAR(40) codigo
        VARCHAR(120) nombre
        DATE fecha_lanzamiento
    }

    CARTA {
        BIGINT id_carta PK
        BIGINT id_edicion FK
        VARCHAR(160) nombre
        VARCHAR(40) numero_coleccionista
        VARCHAR(30) rareza
        VARCHAR(20) acabado
    }

    FUENTE_PRECIO {
        BIGINT id_fuente PK
        VARCHAR(100) nombre UK
        TEXT url_base
        BOOLEAN activa
        TIMESTAMPTZ ultima_consulta
    }

    PRECIO_HISTORICO {
        BIGINT id_precio PK
        BIGINT id_carta FK
        BIGINT id_fuente FK
        NUMERIC precio "precision 12, escala 2"
        CHAR(3) moneda
        TIMESTAMPTZ fecha_registro
        VARCHAR(500) url_referencia
    }

    SEGUIMIENTO {
        BIGINT id_seguimiento PK
        BIGINT id_usuario FK
        BIGINT id_carta FK
        TIMESTAMPTZ fecha_alta
        BOOLEAN notificaciones_activas
    }

    ALERTA {
        BIGINT id_alerta PK
        BIGINT id_usuario FK
        BIGINT id_carta FK
        NUMERIC precio_objetivo "precision 12, escala 2"
        VARCHAR(30) tipo_condicion
        BOOLEAN activa
        TIMESTAMPTZ fecha_creacion
        TIMESTAMPTZ ultima_notificacion
        TIMESTAMPTZ fecha_lectura
    }
```

## 2. Descripción de las entidades

| Entidad | Descripción |
|---|---|
| ROL | Define los perfiles de acceso: administrador y usuario. |
| USUARIO | Almacena las cuentas, su rol y sus contraseñas mediante hash bcrypt. |
| JUEGO | Representa un juego de cartas coleccionables. |
| EDICION | Almacena las colecciones o ediciones de cada juego. |
| CARTA | Representa una impresión concreta de una carta. |
| FUENTE_PRECIO | Identifica el proveedor de los precios registrados. |
| PRECIO_HISTORICO | Guarda cada observación de precio, moneda, fecha, fuente y enlace de referencia. |
| SEGUIMIENTO | Relaciona usuarios con cartas y almacena sus preferencias de notificación. |
| ALERTA | Almacena las condiciones de precio configuradas por cada usuario. |

El modelo está formado por nueve entidades, de las cuales siete
son entidades de negocio, sin contar ROL y USUARIO.

## 3. Relaciones y cardinalidades

### Relaciones 1:N

- ROL — USUARIO: un rol puede estar asignado a varios usuarios.
- JUEGO — EDICION: un juego puede contener varias ediciones.
- EDICION — CARTA: una edición puede contener varias cartas.
- CARTA — PRECIO_HISTORICO: una carta puede disponer de
  múltiples registros históricos de precio.
- FUENTE_PRECIO — PRECIO_HISTORICO: una fuente puede proporcionar
  múltiples observaciones de precio.
- USUARIO — ALERTA: un usuario puede configurar varias alertas.
- CARTA — ALERTA: una carta puede estar asociada a varias alertas.

### Relación N:M

La relación entre USUARIO y CARTA es de muchos a muchos y se
resuelve mediante la entidad intermedia SEGUIMIENTO.

Un usuario puede seguir varias cartas y una carta puede ser
seguida por diferentes usuarios.

La tabla SEGUIMIENTO contiene atributos propios de la relación:

- fecha_alta.
- notificaciones_activas.

La restricción UNIQUE sobre id_usuario e id_carta impide que
un mismo usuario siga dos veces la misma carta.

## 4. Claves y restricciones de integridad

### Claves primarias y foráneas

Todas las entidades disponen de una clave primaria de tipo BIGINT.

Las claves foráneas garantizan la integridad referencial entre
las diferentes entidades.

### Restricciones UNIQUE

- ROL.nombre.
- USUARIO.email.
- JUEGO.nombre.
- FUENTE_PRECIO.nombre.
- EDICION (id_juego, codigo).
- SEGUIMIENTO (id_usuario, id_carta).

### Restricciones CHECK

- PRECIO_HISTORICO.precio debe ser mayor o igual que cero.
- ALERTA.precio_objetivo debe ser mayor que cero.
- PRECIO_HISTORICO.moneda debe ser EUR.
- ALERTA.tipo_condicion debe ser MENOR_IGUAL.
- JUEGO.nombre no puede estar vacío.
- EDICION.codigo no puede estar vacío.
- CARTA.nombre no puede estar vacío.

### Otras reglas

- Los campos obligatorios utilizan NOT NULL.
- PRECIO_HISTORICO.url_referencia es obligatorio.
- La API valida que la URL de referencia sea HTTPS de Cardmarket.
- Los precios utilizan NUMERIC(12,2).
- Las contraseñas se almacenan mediante bcrypt con coste 12.
- Existe un índice sobre id_carta y fecha_registro
  en PRECIO_HISTORICO para facilitar las consultas históricas.

## 5. Integridad referencial

Se utiliza ON DELETE RESTRICT para evitar la eliminación
accidental de entidades que mantienen registros relacionados.

Se utiliza ON DELETE CASCADE en las relaciones entre USUARIO
y sus recursos personales, SEGUIMIENTO y ALERTA.

Estas reglas permiten mantener la coherencia de los datos
y evitar registros huérfanos.

## 6. Justificación de la tercera forma normal (3FN)

### Primera forma normal (1FN)

Todos los atributos contienen valores atómicos.

No se almacenan listas de cartas, precios o alertas dentro
de un único campo.

Cada seguimiento, alerta y observación de precio se registra
en una fila independiente.

### Segunda forma normal (2FN)

Todas las entidades disponen de una clave primaria.

Los atributos de cada entidad dependen de su identificador.

Los atributos propios de SEGUIMIENTO dependen de la relación
completa entre el usuario y la carta.

### Tercera forma normal (3FN)

Los atributos que no forman parte de una clave dependen de
la clave de su entidad y no de otros atributos no clave.

Los datos de juegos, ediciones, cartas, roles y fuentes
se almacenan en entidades independientes.

Por ejemplo:

- El nombre de un juego no se duplica en cada carta.
- El nombre de un rol no se almacena en Usuario.
- Los datos de una fuente no se duplican en cada precio.
- Los seguimientos se almacenan en una tabla intermedia.

El estado de una alerta se calcula a partir de sus fechas
de notificación y lectura, evitando almacenar información
redundante.

Estas decisiones justifican la normalización del modelo
hasta la tercera forma normal.

## 7. Migraciones de la base de datos

La persistencia se gestiona mediante Prisma Migrate.

### Migración inicial

20261118151322_inicial

Crea las entidades, claves primarias, claves foráneas,
restricciones de unicidad e importes e índices.

### Migración de recuperación

20261218000100_validaciones_alertas

Añade:

- Campo fecha_lectura en ALERTA.
- Restricción de moneda EUR.
- Restricción de condición MENOR_IGUAL.
- Validación de nombres y códigos no vacíos.

## 8. Datos de demostración

| Entidad | Registros iniciales |
|---|---:|
| ROL | 2 |
| USUARIO | 10 |
| JUEGO | 10 |
| EDICION | 10 |
| CARTA | 20 |
| FUENTE_PRECIO | 10 |
| PRECIO_HISTORICO | 60 |
| SEGUIMIENTO | 10 |
| ALERTA | 10 |
| Total | 142 |

Los datos se generan mediante un seeder de Prisma.

Cardmarket es la única fuente operativa. Las otras nueve
fuentes son registros de demostración inactivos.

Los precios iniciales son ficticios y se utilizan
exclusivamente para comprobar el funcionamiento del sistema.

## 9. Alcance del modelo

El modelo permite gestionar:

- Registro y autenticación de usuarios.
- Catálogo de juegos, ediciones y cartas.
- Fuentes de precios.
- Histórico de precios.
- Seguimientos personales.
- Alertas de precio.
- Control de acceso mediante roles.

El MVP no incluye compras, ventas, pagos, extracción
automática de precios ni disponibilidad en tiempo real.

## 10. Tecnologías utilizadas

- PostgreSQL.
- Prisma ORM.
- Prisma Migrate.
- TypeScript.
- Mermaid para la representación del DER.

## Autor

Jesús Diego Fernández Diez

2.º DAW Virtual — CIFP Avilés

Proyecto Intermodular — Curso 2026/2027

Recuperación del Hito 2: Backend, persistencia y seguridad.