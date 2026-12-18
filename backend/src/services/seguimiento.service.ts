import * as repo from "../repositories/seguimiento.repository";
import { prisma } from "../config/prisma";
import { HttpError } from "../utils/http";
import { comprobarPropiedad } from "../utils/owner";
export const listar = (usuario: bigint) => repo.listar(usuario);
export async function crear(usuario: bigint, carta: bigint, notificaciones?: boolean) {
  if (!(await prisma.carta.findUnique({where:{id_carta:carta}}))) throw new HttpError(404,"La carta no existe.");
  return repo.crear(usuario, carta, notificaciones);
}
export async function actualizar(id: bigint, usuario: bigint, notificaciones: boolean) {
  comprobarPropiedad(await repo.buscar(id), usuario);
  return repo.actualizar(id,usuario,notificaciones);
}
export async function eliminar(id: bigint, usuario: bigint) {
  comprobarPropiedad(await repo.buscar(id), usuario);
  return repo.eliminar(id,usuario);
}
