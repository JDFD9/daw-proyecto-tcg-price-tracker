import { prisma } from "../config/prisma";
import type { z } from "zod";
import { alertaSchema, alertaUpdate } from "../validation/schemas";
export const listar = (id_usuario?: bigint) => prisma.alerta.findMany({ where: { id_usuario }, include: { carta: true }, orderBy: { fecha_creacion: "desc" } });
export const buscar = (id_alerta: bigint) => prisma.alerta.findUnique({ where: { id_alerta }, include: { carta: true } });
export const crear = (id_usuario: bigint, data: z.infer<typeof alertaSchema>) => prisma.alerta.create({data:{...data, id_usuario}});
export const actualizar = (id_alerta: bigint, id_usuario: bigint, data: z.infer<typeof alertaUpdate> | { fecha_lectura: Date }) => prisma.alerta.update({ where:{id_alerta, id_usuario}, data });
export const eliminar = (id_alerta: bigint, id_usuario: bigint) => prisma.alerta.delete({ where:{id_alerta, id_usuario} });
