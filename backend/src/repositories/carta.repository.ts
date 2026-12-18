import { prisma } from "../config/prisma";
import type { z } from "zod";
import { cartaSchema, cartaUpdate, cartaQuery } from "../validation/schemas";
export const listar = (q: z.infer<typeof cartaQuery>) => prisma.carta.findMany({ where: { nombre: q.q ? { contains: q.q, mode: "insensitive" } : undefined, id_edicion: q.id_edicion, edicion: q.id_juego ? { id_juego: q.id_juego } : undefined }, include: { edicion: { include: { juego: true } } }, orderBy: { nombre: "asc" } });
export const buscar = (id: bigint) => prisma.carta.findUnique({ where: { id_carta: id }, include: { edicion: { include: { juego: true } } } });
export const crear = (data: z.infer<typeof cartaSchema>) => prisma.carta.create({ data });
export const actualizar = (id: bigint, data: z.infer<typeof cartaUpdate>) => prisma.carta.update({ where: { id_carta: id }, data });
export const eliminar = (id: bigint) => prisma.carta.delete({ where: { id_carta: id } });
