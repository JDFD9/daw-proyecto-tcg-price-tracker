import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import type { z } from "zod";
import { registerSchema } from "../validation/schemas";
import { buscarUsuarioPorEmail, buscarRolUsuario, crearUsuario } from "../repositories/auth.repository";
import { HttpError } from "../utils/http";

function jwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32 || secret.includes("REEMPLAZAR")) throw new Error("Configura JWT_SECRET con al menos 32 caracteres aleatorios");
  return secret;
}
export async function registrar(datos: z.infer<typeof registerSchema>) {
  if (await buscarUsuarioPorEmail(datos.email)) throw new HttpError(409, "El correo ya está registrado");
  const rol = await buscarRolUsuario();
  const usuario = await crearUsuario({ nombre: datos.nombre, email: datos.email, id_rol: rol.id_rol, password_hash: await bcrypt.hash(datos.password, 12) });
  return { id: usuario.id_usuario, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol.nombre };
}
export async function login(email: string, password: string) {
  const usuario = await buscarUsuarioPorEmail(email);
  if (!usuario || !usuario.activo || !(await bcrypt.compare(password, usuario.password_hash))) throw new HttpError(401, "Correo o contraseña incorrectos");
  const token = jwt.sign({ sub: usuario.id_usuario.toString(), rol: usuario.rol.nombre }, jwtSecret(), { expiresIn: "2h", algorithm: "HS256" });
  return { token, usuario: { id: usuario.id_usuario, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol.nombre } };
}
