import type { Response, NextFunction } from "express";
import type { AuthRequest } from "./authGuard";
import { HttpError } from "../utils/http";
export function roleGuard(...rolesPermitidos: string[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.usuario) throw new HttpError(401, "Debes iniciar sesión.");
    if (!rolesPermitidos.includes(req.usuario.rol)) throw new HttpError(403, "No tienes permisos para acceder a este recurso.");
    next();
  };
}
