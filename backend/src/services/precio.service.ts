import type { z } from "zod";
import { precioSchema, precioUpdate } from "../validation/schemas";
import * as repo from "../repositories/precio.repository";
import { prisma } from "../config/prisma";
import { HttpError } from "../utils/http";
async function validarRelaciones(data: { id_carta?: bigint; id_fuente?: bigint }) {
  if (data.id_carta !== undefined && !(await prisma.carta.findUnique({ where: { id_carta: data.id_carta } }))) throw new HttpError(404, "La carta no existe.");
  if (data.id_fuente !== undefined) {
    const fuente = await prisma.fuentePrecio.findUnique({ where: { id_fuente: data.id_fuente } });
    if (!fuente) throw new HttpError(404, "La fuente no existe.");
    if (!fuente.activa || fuente.nombre !== "Cardmarket") throw new HttpError(422, "Solo se permite Cardmarket como fuente activa del MVP.");
  }
}
export const listar = (idCarta?: bigint) => repo.listar(idCarta);
export async function historialCarta(idCarta: bigint) {
  await validarRelaciones({id_carta:idCarta});
  return repo.listar(idCarta);
}
export async function buscar(id: bigint) {
  const precio = await repo.buscar(id);
  if (!precio) throw new HttpError(404, "Precio no encontrado");
  return precio;
}
export async function crear(data: z.infer<typeof precioSchema>) {
  await validarRelaciones(data);
  return repo.crearYNotificar(data);
}
export async function actualizar(id: bigint, data: z.infer<typeof precioUpdate>) {
  await validarRelaciones(data);
  return repo.actualizar(id, data);
}
export const eliminar = (id: bigint) => repo.eliminar(id);
