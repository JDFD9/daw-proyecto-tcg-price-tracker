import express from "express";
import cors from "cors";
import { z } from "zod";
import { Prisma } from "../generated/prisma/client";
import { HttpError } from "./utils/http";
import authRoutes from "./routes/auth.routes";
import cartaRoutes from "./routes/carta.routes";
import seguimientoRoutes from "./routes/seguimiento.routes";
import juegoRoutes from "./routes/juego.routes";
import edicionRoutes from "./routes/edicion.routes";
import precioRoutes from "./routes/precio.routes";
import alertaRoutes from "./routes/alerta.routes";
import adminRoutes from "./routes/admin.routes";

export const app = express();
app.disable("x-powered-by");
app.set("json replacer", (_key: string, value: unknown) => typeof value === "bigint" ? value.toString() : value);
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (_req, res) => { res.json({ data: { status: "ok", message: "API TCG Price Tracker funcionando" } }); });
app.use("/api/auth", authRoutes);
app.use("/api/cartas", cartaRoutes);
app.use("/api/seguimientos", seguimientoRoutes);
app.use("/api/juegos", juegoRoutes);
app.use("/api/ediciones", edicionRoutes);
app.use("/api/precios", precioRoutes);
app.use("/api/alertas", alertaRoutes);
app.use("/api", adminRoutes);
app.use((_req, _res, next) => next(new HttpError(404, "Ruta no encontrada")));

const titles: Record<number, string> = { 400: "Bad Request", 401: "Unauthorized", 403: "Forbidden", 404: "Not Found", 409: "Conflict", 413: "Payload Too Large", 422: "Unprocessable Content", 500: "Internal Server Error" };
app.use((error: unknown, req: express.Request, res: express.Response, _next: express.NextFunction) => {
  let status = 500, detail = "Se ha producido un error interno en el servidor.";
  let errors: { campo: string; mensaje: string }[] | undefined;
  if (error instanceof HttpError) { status = error.status; detail = error.message; }
  else if (error instanceof z.ZodError) {
    status = 422; detail = "Los datos no cumplen las reglas de validación.";
    errors = error.issues.map(i => ({ campo: i.path.join("."), mensaje: i.message }));
  } else if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") { status = 409; detail = "Ya existe un registro con esos datos únicos."; }
    else if (["P2003", "P2014"].includes(error.code)) { status = 409; detail = "Operación incompatible con los registros relacionados."; }
    else if (error.code === "P2025") { status = 404; detail = "El registro solicitado no existe."; }
    else if (["P2000", "P2004", "P2020"].includes(error.code)) { status = 422; detail = "Los datos infringen una restricción de la base de datos."; }
  } else if (typeof error === "object" && error !== null && "type" in error) {
    if (error.type === "entity.parse.failed") { status = 400; detail = "JSON mal formado."; }
    if (error.type === "entity.too.large") { status = 413; detail = "Cuerpo de petición demasiado grande."; }
  }
  if (status === 500) console.error("Error interno:", error);
  if (status === 401) res.set("WWW-Authenticate", "Bearer");
  res.status(status).type("application/problem+json").json({ type: "about:blank", title: titles[status], status, detail, instance: req.path, ...(errors ? { errors } : {}) });
});
