import type { Request, Response } from "express";
import { id, edicionSchema, edicionUpdate, edicionQuery } from "../validation/schemas";
import * as service from "../services/edicion.service";
export async function listar(req: Request, res: Response) {
  res.json({ data: await service.listar(edicionQuery.parse(req.query)) });
}
export async function buscar(req: Request, res: Response) {
  res.json({ data: await service.buscar(id.parse(req.params.id)) });
}
export async function crear(req: Request, res: Response) {
  res.status(201).json({ data: await service.crear(edicionSchema.parse(req.body)) });
}
export async function actualizar(req: Request, res: Response) {
  res.json({ data: await service.actualizar(id.parse(req.params.id), edicionUpdate.parse(req.body)) });
}
export async function eliminar(req: Request, res: Response) {
  await service.eliminar(id.parse(req.params.id));
  res.status(204).send();
}
