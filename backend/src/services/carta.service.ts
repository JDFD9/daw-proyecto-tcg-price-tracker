import type { z } from "zod";
import { cartaSchema, cartaUpdate, cartaQuery } from "../validation/schemas";
import * as repo from "../repositories/carta.repository";
import { prisma } from "../config/prisma";
import { HttpError } from "../utils/http";
export const listar = (q: z.infer<typeof cartaQuery>) => repo.listar(q);
export async function buscar(id: bigint) {
  const item = await repo.buscar(id);
  if (!item) throw new HttpError(404, "Registro no encontrado.");
  return item;
}
export async function crear(data: z.infer<typeof cartaSchema>) {
  if (data.id_edicion !== undefined && !(await prisma.edicion.findUnique({where:{id_edicion:data.id_edicion}}))) throw new HttpError(404, "La edición no existe");
  return repo.crear(data);
}
export async function actualizar(id: bigint, data: z.infer<typeof cartaUpdate>) {
  if (data.id_edicion !== undefined && !(await prisma.edicion.findUnique({where:{id_edicion:data.id_edicion}}))) throw new HttpError(404, "La edición no existe");
  return repo.actualizar(id, data);
}
export const eliminar = (id: bigint) => repo.eliminar(id);
