import type { Request, Response, NextFunction } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { prisma } from "../config/prisma";
import { HttpError } from "../utils/http";
export interface AuthRequest extends Request { usuario?: { id: string; rol: string }; }
export async function authGuard(req: AuthRequest, _res: Response, next: NextFunction) {
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) throw new HttpError(401, "Debes enviar un token de autenticación.");
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32 || secret.includes("REEMPLAZAR")) throw new Error("JWT_SECRET no está configurado correctamente");
  let payload: JwtPayload;
  try {
    payload = jwt.verify(authorization.slice(7), secret, { algorithms: ["HS256"] }) as JwtPayload;
    if (typeof payload.sub !== "string" || !/^[1-9]\d{0,18}$/.test(payload.sub) || BigInt(payload.sub) > 9223372036854775807n) throw new Error();
  } catch { throw new HttpError(401, "Token inválido o caducado."); }
  const usuario = await prisma.usuario.findUnique({ where: { id_usuario: BigInt(payload.sub!) }, include: { rol: true } });
  if (!usuario || !usuario.activo) throw new HttpError(401, "Usuario inexistente o inactivo.");
  req.usuario = { id: usuario.id_usuario.toString(), rol: usuario.rol.nombre };
  next();
}
