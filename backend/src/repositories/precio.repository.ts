import { prisma } from "../config/prisma";
import type { z } from "zod";
import { precioSchema, precioUpdate } from "../validation/schemas";
export const listar = (id_carta?: bigint) => prisma.precioHistorico.findMany({ where: { id_carta }, include: { fuente: true }, orderBy: [{ fecha_registro: "asc" }, { id_precio: "asc" }] });
export const buscar = (id_precio: bigint) => prisma.precioHistorico.findUnique({where:{id_precio}, include:{fuente:true}});
export const crearYNotificar = (data: z.infer<typeof precioSchema>) => prisma.$transaction(async tx => {
  const precio = await tx.precioHistorico.create({ data });
  const ultimo = await tx.precioHistorico.findFirst({ where: { id_carta: precio.id_carta }, orderBy: [{ fecha_registro: "desc" }, { id_precio: "desc" }] });
  // Un registro histórico anterior al último no activa una alerta actual.
  if (ultimo?.id_precio === precio.id_precio) {
    await tx.alerta.updateMany({
      where: { id_carta: precio.id_carta, activa: true, tipo_condicion: "MENOR_IGUAL", precio_objetivo: { gte: precio.precio } },
      data: { ultima_notificacion: new Date(), fecha_lectura: null },
    });
  }
  return precio;
});
export const actualizar = (id_precio: bigint, data: z.infer<typeof precioUpdate>) => prisma.precioHistorico.update({ where: { id_precio }, data });
export const eliminar = (id_precio: bigint) => prisma.precioHistorico.delete({where:{id_precio}});
