import type { z } from "zod";
import { juegoSchema, juegoUpdate } from "../validation/schemas";
import * as repo from "../repositories/juego.repository";
import { prisma } from "../config/prisma";
import { HttpError } from "../utils/http";
export const listar = () => repo.listar();
export async function buscar(id: bigint) {
  const item = await repo.buscar(id);
  if (!item) throw new HttpError(404, "Registro no encontrado.");
  return item;
}
export async function crear(data: z.infer<typeof juegoSchema>) {
  
  return repo.crear(data);
}
export async function actualizar(id: bigint, data: z.infer<typeof juegoUpdate>) {
  
  return repo.actualizar(id, data);
}
export const eliminar = (id: bigint) => repo.eliminar(id);
