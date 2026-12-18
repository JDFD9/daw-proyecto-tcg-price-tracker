import type { z } from "zod";
import { alertaSchema, alertaUpdate } from "../validation/schemas";
import * as repo from "../repositories/alerta.repository";
import { prisma } from "../config/prisma";
import { HttpError } from "../utils/http";
import { comprobarPropiedad } from "../utils/owner";
function conEstado<T extends { ultima_notificacion: Date | null; fecha_lectura: Date | null }>(a: T) {
  return { ...a, estado: !a.ultima_notificacion ? "SIN_ACTIVAR" : a.fecha_lectura ? "CONSULTADA" : "PENDIENTE" };
}
export async function listar(usuario?: bigint) { return (await repo.listar(usuario)).map(conEstado); }
export async function buscar(id: bigint, usuario: bigint) {
  const a = await repo.buscar(id);
  comprobarPropiedad(a, usuario);
  return conEstado(a!);
}
export async function crear(usuario: bigint, data: z.infer<typeof alertaSchema>) {
  if (!(await prisma.carta.findUnique({where:{id_carta:data.id_carta}}))) throw new HttpError(404, "La carta no existe");
  return conEstado(await repo.crear(usuario, data));
}
export async function actualizar(id: bigint, usuario: bigint, data: z.infer<typeof alertaUpdate>) {
  await buscar(id, usuario);
  return conEstado(await repo.actualizar(id, usuario, data));
}
export async function marcarLeida(id: bigint, usuario: bigint) {
  const a = await buscar(id, usuario);
  if (!a.ultima_notificacion) throw new HttpError(422, "La alerta aún no se ha activado.");
  return conEstado(await repo.actualizar(id, usuario, { fecha_lectura: new Date() }));
}
export async function eliminar(id: bigint, usuario: bigint) { await buscar(id, usuario); await repo.eliminar(id, usuario); }
