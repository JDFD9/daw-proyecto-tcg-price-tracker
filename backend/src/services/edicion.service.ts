import type { z } from "zod";
import { edicionSchema, edicionUpdate, edicionQuery } from "../validation/schemas";
import * as repo from "../repositories/edicion.repository";
import { prisma } from "../config/prisma";
import { HttpError } from "../utils/http";
export const listar = (q: z.infer<typeof edicionQuery>) => repo.listar(q);
export async function buscar(id: bigint) {
  const item = await repo.buscar(id);
  if (!item) throw new HttpError(404, "Registro no encontrado.");
  return item;
}
export async function crear(data: z.infer<typeof edicionSchema>) {
  if (data.id_juego !== undefined && !(await prisma.juego.findUnique({where:{id_juego:data.id_juego}}))) throw new HttpError(404, "El juego no existe");
  return repo.crear(data);
}
export async function actualizar(id: bigint, data: z.infer<typeof edicionUpdate>) {
  if (data.id_juego !== undefined && !(await prisma.juego.findUnique({where:{id_juego:data.id_juego}}))) throw new HttpError(404, "El juego no existe");
  return repo.actualizar(id, data);
}
export const eliminar = (id: bigint) => repo.eliminar(id);
