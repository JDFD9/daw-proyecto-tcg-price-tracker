import type { Request, Response } from "express";
import { login, registrar } from "../services/auth.service";
import { loginSchema, registerSchema } from "../validation/schemas";
export async function loginController(req: Request, res: Response) {
  const { email, password } = loginSchema.parse(req.body);
  res.json({ data: await login(email, password) });
}
export async function registroController(req: Request, res: Response) {
  res.status(201).json({ data: await registrar(registerSchema.parse(req.body)) });
}
