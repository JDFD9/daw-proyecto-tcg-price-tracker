import type { Response } from "express";
import type { AuthRequest } from "../middlewares/authGuard";
import { usuarioId } from "../utils/owner";
import { id, seguimientoSchema, seguimientoUpdate } from "../validation/schemas";
import * as service from "../services/seguimiento.service";
export async function listar(req: AuthRequest, res: Response) { res.json({data: await service.listar(usuarioId(req))}); }
export async function crear(req: AuthRequest, res: Response) {
  const data = seguimientoSchema.parse(req.body);
  res.status(201).json({data: await service.crear(usuarioId(req), data.id_carta, data.notificaciones_activas)});
}
export async function actualizar(req: AuthRequest, res: Response) {
  res.json({data:await service.actualizar(id.parse(req.params.id),usuarioId(req),seguimientoUpdate.parse(req.body).notificaciones_activas)});
}
export async function eliminar(req: AuthRequest, res: Response) {
  await service.eliminar(id.parse(req.params.id),usuarioId(req));
  res.status(204).send();
}
