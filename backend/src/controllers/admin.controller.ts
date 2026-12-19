import type { Request, Response } from "express";
import type { AuthRequest } from "../middlewares/authGuard";
import { usuarioId } from "../utils/owner";
import { id, usuarioUpdate } from "../validation/schemas";
import * as service from "../services/admin.service";
export async function usuarios(_req: Request,res:Response) { res.json({data:await service.usuarios()}); }
export async function cambiarActivo(req: AuthRequest,res:Response) { res.json({data:await service.cambiarActivo(id.parse(req.params.id),usuarioId(req),usuarioUpdate.parse(req.body).activo)}); }
export async function roles(_req: Request,res:Response) { res.json({data:await service.roles()}); }
export async function fuentes(_req: Request,res:Response) { res.json({data:await service.fuentes(true)}); }
export async function todasFuentes(_req: Request,res:Response) { res.json({data:await service.fuentes(false)}); }
