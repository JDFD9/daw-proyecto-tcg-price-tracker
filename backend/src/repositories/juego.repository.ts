import { prisma } from "../config/prisma";
import type { z } from "zod";
import { juegoSchema, juegoUpdate } from "../validation/schemas";
export const listar = () => prisma.juego.findMany({ where: {}, include: {}, orderBy: { nombre: "asc" } });
export const buscar = (id: bigint) => prisma.juego.findUnique({ where: { id_juego: id }, include: {} });
export const crear = (data: z.infer<typeof juegoSchema>) => prisma.juego.create({ data });
export const actualizar = (id: bigint, data: z.infer<typeof juegoUpdate>) => prisma.juego.update({ where: { id_juego: id }, data });
export const eliminar = (id: bigint) => prisma.juego.delete({ where: { id_juego: id } });
