import { prisma } from "../config/prisma";
const usuarioPublico = { id_usuario: true, nombre: true, email: true, activo: true, fecha_creacion: true, rol: { select: { nombre: true } } } as const;
export const usuarios = () => prisma.usuario.findMany({select:usuarioPublico,orderBy:{id_usuario:"asc"}});
export const cambiarActivo = (id_usuario: bigint, activo: boolean) => prisma.usuario.update({where:{id_usuario},data:{activo},select:usuarioPublico});
export const roles = () => prisma.rol.findMany({ orderBy:{id_rol:"asc"} });
export const fuentes = (soloActivas: boolean) => prisma.fuentePrecio.findMany({where:soloActivas?{activa:true}:{},orderBy:{id_fuente:"asc"}});
