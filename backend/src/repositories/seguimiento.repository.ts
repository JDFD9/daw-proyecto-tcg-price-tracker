import { prisma } from "../config/prisma";
export const listar = (id_usuario: bigint) => prisma.seguimiento.findMany({ where: { id_usuario }, include: { carta: { include: { edicion: { include: { juego: true } } } } }, orderBy: { fecha_alta: "desc" } });
export const buscar = (id_seguimiento: bigint) => prisma.seguimiento.findUnique({where:{id_seguimiento}});
export const crear = (id_usuario: bigint, id_carta: bigint, notificaciones_activas?: boolean) => prisma.seguimiento.create({data:{id_usuario,id_carta,notificaciones_activas}});
export const actualizar = (id_seguimiento: bigint, id_usuario: bigint, notificaciones_activas: boolean) => prisma.seguimiento.update({where:{id_seguimiento,id_usuario}, data:{notificaciones_activas}});
export const eliminar = (id_seguimiento: bigint, id_usuario: bigint) => prisma.seguimiento.delete({where:{id_seguimiento,id_usuario}});
