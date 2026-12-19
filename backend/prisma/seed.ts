
import "dotenv/config";
import bcrypt from "bcrypt";
import { prisma } from "../src/config/prisma";

async function main() {
  if (process.env.NODE_ENV === "production" || process.env.SEED_DEMO !== "true") {
    throw new Error("El seed es solo para desarrollo. Configura SEED_DEMO=true fuera de producción.");
  }
  console.log("Iniciando seed de demostración de TCG Price Tracker (precios ficticios)...");

  // 1. Roles
  const adminRol = await prisma.rol.upsert({
    where: { nombre: "admin" },
    update: {},
    create: {
      nombre: "admin",
      descripcion: "Administrador del sistema",
    },
  });

  const userRol = await prisma.rol.upsert({
    where: { nombre: "user" },
    update: {},
    create: {
      nombre: "user",
      descripcion: "Usuario estándar",
    },
  });

  // 2. Usuarios con contraseñas cifradas
  const adminPassword = await bcrypt.hash("Admin1234!", 12);
  const userPassword = await bcrypt.hash("User1234!", 12);

  const usuarios = [];

  for (let i = 0; i < 10; i++) {
    const esAdmin = i === 0;
    const email = esAdmin
      ? "admin@cifpaviles.es"
      : `user${i}@cifpaviles.es`;

    const usuario = await prisma.usuario.upsert({
      where: { email },
      update: {},
      create: {
        nombre: esAdmin ? "Administrador" : `Usuario ${i}`,
        email,
        password_hash: esAdmin ? adminPassword : userPassword,
        id_rol: esAdmin ? adminRol.id_rol : userRol.id_rol,
      },
    });

    usuarios.push(usuario);
  }

  // 3. Juegos de cartas
  const nombresJuegos = [
    "Magic: The Gathering",
    "Pokémon TCG",
    "Yu-Gi-Oh!",
    "One Piece Card Game",
    "Disney Lorcana",
    "Flesh and Blood",
    "Digimon Card Game",
    "Star Wars Unlimited",
    "Altered TCG",
    "Riftbound",
  ];

  const juegos = [];

  for (const nombre of nombresJuegos) {
    const juego = await prisma.juego.upsert({
      where: { nombre },
      update: {},
      create: {
        nombre,
        descripcion: `Juego de cartas coleccionables: ${nombre}`,
      },
    });

    juegos.push(juego);
  }

  // Catálogo sintético reconocible como demostración, no fichas reales.
  const demos = [
    ["Dominio arcano", "Custodio del maná", "Ráfaga del alba"],
    ["Horizontes de energía", "Explorador eléctrico", "Guardián del bosque"],
    ["Guardianes del duelo", "Dragón de cristal", "Escudo espectral"],
    ["Rutas del tesoro", "Capitán del arrecife", "Mapa de la tormenta"],
    ["Reino de tinta", "Guardián de la biblioteca", "Estrella de tinta"],
    ["Arena de leyendas", "Defensor de acero", "Golpe de ceniza"],
    ["Mundo digital", "Centinela de datos", "Núcleo brillante"],
    ["Frontera estelar", "Piloto de la frontera", "Crucero de exploración"],
    ["Senderos perdidos", "Viajera del valle", "Faro de los caminos"],
    ["Campos de batalla", "Custodio de la grieta", "Oráculo de la niebla"],
  ];
  // 4. Ediciones de demostración
  const ediciones = [];

  for (let i = 0; i < juegos.length; i++) {
    const edicion = await prisma.edicion.upsert({
      where: {
        id_juego_codigo: {
          id_juego: juegos[i].id_juego,
          codigo: `DEMO-${i + 1}`,
        },
      },
      update: {},
      create: {
        id_juego: juegos[i].id_juego,
        codigo: `DEMO-${i + 1}`,
        nombre: `DEMO · ${demos[i][0]}`,
        fecha_lanzamiento: new Date("2026-09-01T00:00:00Z"),
      },
    });

    ediciones.push(edicion);
  }

  // 5. Cartas: dos por edición
  const cartas = [];

  for (let i = 0; i < ediciones.length; i++) {
    for (let j = 1; j <= 2; j++) {
      const nombre = `DEMO · ${demos[i][j]}`;
      const numero = String(j).padStart(3, "0");

      let carta = await prisma.carta.findFirst({
        where: {
          id_edicion: ediciones[i].id_edicion,
          numero_coleccionista: numero,
          nombre: { in: [nombre, `Carta Demo ${i + 1}-${j}`] },
        },
      });

      if (!carta) {
        carta = await prisma.carta.create({
          data: {
            id_edicion: ediciones[i].id_edicion,
            nombre,
            numero_coleccionista: numero,
            rareza: j === 1 ? "Común" : "Rara",
            acabado: "Normal",
          },
        });
      }

      cartas.push(carta);
    }
  }

  // 6. Fuente de precios del MVP
  const fuente = await prisma.fuentePrecio.upsert({
    where: { nombre: "Cardmarket" },
    update: {
      url_base: "https://www.cardmarket.com",
      activa: true,
    },
    create: {
      nombre: "Cardmarket",
      url_base: "https://www.cardmarket.com",
      activa: true,
    },
  });

  // 9 fuentes de prueba inactivas completan el catálogo sin incorporar
  // otras fuentes operativas. No representan comercios reales.
  for (let i = 1; i <= 9; i++) {
    await prisma.fuentePrecio.upsert({
      where: { nombre: `Fuente DEMO inactiva ${i}` },
      update: { activa: false },
      create: { nombre: `Fuente DEMO inactiva ${i}`, url_base: `https://fuente-${i}.example.invalid`, activa: false },
    });
  }

  // Precios exclusivamente ficticios: tres fechas por carta.
  for (let i = 0; i < cartas.length; i++) {
    for (let j = 0; j < 3; j++) {
      const fecha = new Date(Date.UTC(2026, 9, 1 + j * 7, 12));
      const existente = await prisma.precioHistorico.findFirst({
        where: { id_carta: cartas[i].id_carta, id_fuente: fuente.id_fuente, fecha_registro: fecha },
      });
      if (!existente) {
        await prisma.precioHistorico.create({
          data: { id_carta: cartas[i].id_carta, id_fuente: fuente.id_fuente,
            precio: ((i+1)*1.25+j*0.15).toFixed(2), moneda: "EUR", fecha_registro: fecha,
            url_referencia: "https://www.cardmarket.com" },
        });
      }
    }
  }

  // 8. Seguimientos: relación M:N con atributos
  for (let i = 0; i < 10; i++) {
    await prisma.seguimiento.upsert({
      where: {
        id_usuario_id_carta: {
          id_usuario: usuarios[i].id_usuario,
          id_carta: cartas[i].id_carta,
        },
      },
      update: {},
      create: {
        id_usuario: usuarios[i].id_usuario,
        id_carta: cartas[i].id_carta,
        notificaciones_activas: true,
      },
    });
  }

  // 9. Alertas de precios
  for (let i = 0; i < 10; i++) {
    const existente = await prisma.alerta.findFirst({
      where: {
        id_usuario: usuarios[i].id_usuario,
        id_carta: cartas[i].id_carta,
        tipo_condicion: "MENOR_IGUAL",
      },
    });

    if (!existente) {
      await prisma.alerta.create({
        data: {
          id_usuario: usuarios[i].id_usuario,
          id_carta: cartas[i].id_carta,
          precio_objetivo: ((i + 1) * 1.1).toFixed(2),
          tipo_condicion: "MENOR_IGUAL",
          activa: true,
        },
      });
    }
  }

  console.log("Seed completado correctamente.");

  const resumen = {
    roles: await prisma.rol.count(),
    usuarios: await prisma.usuario.count(),
    juegos: await prisma.juego.count(),
    ediciones: await prisma.edicion.count(),
    cartas: await prisma.carta.count(),
    fuentes: await prisma.fuentePrecio.count(),
    precios: await prisma.precioHistorico.count(),
    seguimientos: await prisma.seguimiento.count(),
    alertas: await prisma.alerta.count(),
  };

  console.table(resumen);
}

main()
  .catch((error) => {
    console.error("Error ejecutando el seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
