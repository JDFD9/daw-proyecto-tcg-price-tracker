import { prisma } from "../config/prisma";
export const buscarUsuarioPorEmail = (email: string) => prisma.usuario.findUnique({ where: { email }, include: { rol: true } });
export const buscarRolUsuario = () => prisma.rol.findUniqueOrThrow({ where: { nombre: "user" } });
export const crearUsuario = (data: { nombre: string; email: string; password_hash: string; id_rol: bigint }) =>
  prisma.usuario.create({ data, include: { rol: true } });
