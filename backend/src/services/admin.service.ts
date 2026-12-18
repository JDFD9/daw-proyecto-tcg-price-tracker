import * as repo from "../repositories/admin.repository";
import { HttpError } from "../utils/http";
export const usuarios = repo.usuarios;
export const roles = repo.roles;
export const fuentes = repo.fuentes;
export async function cambiarActivo(id: bigint, actor: bigint, activo: boolean) {
  if (id === actor && !activo) throw new HttpError(422,"No puedes desactivar tu propia cuenta.");
  return repo.cambiarActivo(id,activo);
}
