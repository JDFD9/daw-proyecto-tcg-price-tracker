import type { Response } from "express";
import type { AuthRequest } from "../middlewares/authGuard";
import { usuarioId } from "../utils/owner";
import { id, alertaSchema, alertaUpdate } from "../validation/schemas";
import * as service from "../services/alerta.service";
export async function listar(req: AuthRequest, res: Response) { res.json({ data: await service.listar(usuarioId(req)) }); }
export async function listarTodas(_req: AuthRequest, res: Response) { res.json({data: await service.listar()}); }
export async function buscar(req: AuthRequest, res: Response) { res.json({ data: await service.buscar(id.parse(req.params.id), usuarioId(req)) }); }
export async function crear(req: AuthRequest, res: Response) { res.status(201).json({ data: await service.crear(usuarioId(req), alertaSchema.parse(req.body)) }); }
export async function actualizar(req: AuthRequest, res: Response) { res.json({ data: await service.actualizar(id.parse(req.params.id), usuarioId(req), alertaUpdate.parse(req.body)) }); }
export async function marcarLeida(req: AuthRequest, res: Response) { res.json({ data: await service.marcarLeida(id.parse(req.params.id), usuarioId(req)) }); }
export async function eliminar(req: AuthRequest, res: Response) { await service.eliminar(id.parse(req.params.id), usuarioId(req)); res.status(204).send(); }
