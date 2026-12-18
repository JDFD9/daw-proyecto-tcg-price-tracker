import type { AuthRequest } from "../middlewares/authGuard";
import { HttpError } from "./http";
export const usuarioId = (req: AuthRequest) => {
  if (!req.usuario) throw new HttpError(401, "Debes iniciar sesión.");
  return BigInt(req.usuario.id);
};
export function comprobarPropiedad(registro: { id_usuario: bigint } | null, usuario: bigint) {
  if (!registro) throw new HttpError(404, "El registro solicitado no existe.");
  if (registro.id_usuario !== usuario) throw new HttpError(403, "No puedes acceder a recursos de otro usuario.");
}
