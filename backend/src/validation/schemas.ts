import { z } from "zod";

// BIGINT remains a string in JSON: JS numbers cannot represent every BIGINT exactly.
export const id = z.union([z.string().regex(/^[1-9]\d{0,18}$/), z.number().int().positive().max(Number.MAX_SAFE_INTEGER)])
  .transform(v => BigInt(v)).refine(v => v <= 9223372036854775807n, "ID fuera de rango");
const text = (max: number) => z.string().trim().min(1).max(max);
const password = z.string().min(8).max(72).refine(v => Buffer.byteLength(v, "utf8") <= 72, "Máximo 72 bytes para bcrypt");
const email = z.string().trim().toLowerCase().email().max(160);
const url = z.string().url().max(500).refine(v => {
  try {
    const u = new URL(v);
    return u.protocol === "https:" && (u.hostname === "cardmarket.com" || u.hostname === "www.cardmarket.com") && !u.username && !u.password;
  } catch { return false; }
}, "Debe ser un enlace HTTPS de Cardmarket");
const money = z.union([z.string(), z.number().finite().transform(v => String(v))])
  .refine(v => /^\d{1,10}(\.\d{1,2})?$/.test(v), "Importe no negativo con hasta 2 decimales");
const positiveMoney = money.refine(v => Number(v) > 0, "El precio objetivo debe ser positivo");
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(v => {
  const d = new Date(v + "T00:00:00Z");
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}, "Fecha inválida").transform(v => new Date(v + "T00:00:00Z"));
const datetime = z.string().datetime({ offset: true }).transform(v => new Date(v));
const changed = <T extends z.ZodRawShape>(schema: z.ZodObject<T>) =>
  schema.partial().refine(v => Object.keys(v).length > 0, "Indica al menos un campo");

export const loginSchema = z.object({ email, password: z.string().min(1).max(72).refine(v => Buffer.byteLength(v) <= 72) }).strict();
export const registerSchema = z.object({ nombre: text(80), email, password }).strict();
export const juegoSchema = z.object({ nombre: text(80), descripcion: z.string().trim().max(3000).nullable().optional() }).strict();
export const juegoUpdate = changed(juegoSchema);
export const edicionSchema = z.object({ id_juego: id, codigo: text(40), nombre: text(120), fecha_lanzamiento: date.nullable().optional() }).strict();
export const edicionUpdate = changed(edicionSchema);
export const cartaSchema = z.object({ id_edicion: id, nombre: text(160), numero_coleccionista: text(40).nullable().optional(), rareza: text(30).nullable().optional(), acabado: text(20).nullable().optional() }).strict();
export const cartaUpdate = changed(cartaSchema);
export const precioSchema = z.object({ id_carta: id, id_fuente: id, precio: money, moneda: z.literal("EUR").optional(), fecha_registro: datetime.optional(), url_referencia: url }).strict();
export const precioUpdate = changed(precioSchema);
export const seguimientoSchema = z.object({ id_carta: id, notificaciones_activas: z.boolean().optional() }).strict();
export const seguimientoUpdate = z.object({ notificaciones_activas: z.boolean() }).strict();
export const alertaSchema = z.object({ id_carta: id, precio_objetivo: positiveMoney, tipo_condicion: z.literal("MENOR_IGUAL").optional(), activa: z.boolean().optional() }).strict();
export const alertaUpdate = changed(z.object({ precio_objetivo: positiveMoney, activa: z.boolean(), tipo_condicion: z.literal("MENOR_IGUAL") }).strict());
export const usuarioUpdate = z.object({ activo: z.boolean() }).strict();
export const cartaQuery = z.object({ q: text(160).optional(), id_juego: id.optional(), id_edicion: id.optional() }).strict();
export const edicionQuery = z.object({ id_juego: id.optional() }).strict();
export const precioQuery = z.object({ id_carta: id.optional() }).strict();
