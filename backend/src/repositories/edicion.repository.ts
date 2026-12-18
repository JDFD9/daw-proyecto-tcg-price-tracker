import { prisma } from "../config/prisma";
import type { z } from "zod";
import { edicionSchema, edicionUpdate, edicionQuery } from "../validation/schemas";
export const listar = (q: z.infer<typeof edicionQuery>) => prisma.edicion.findMany({ where: { id_juego: q.id_juego }, include: { juego: true }, orderBy: { id_edicion: "asc" } });
export const buscar = (id: bigint) => prisma.edicion.findUnique({ where: { id_edicion: id }, include: { juego: true } });
export const crear = (data: z.infer<typeof edicionSchema>) => prisma.edicion.create({ data });
export const actualizar = (id: bigint, data: z.infer<typeof edicionUpdate>) => prisma.edicion.update({ where: { id_edicion: id }, data });
export const eliminar = (id: bigint) => prisma.edicion.delete({ where: { id_edicion: id } });
