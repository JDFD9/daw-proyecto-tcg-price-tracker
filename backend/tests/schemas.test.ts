import { test } from "node:test";
import assert from "node:assert/strict";
import { id, registerSchema, precioSchema, alertaSchema, cartaSchema, edicionSchema } from "../src/validation/schemas";
test("IDs positivos y sin pérdida de precisión", () => {
  assert.equal(id.parse("9223372036854775807"), 9223372036854775807n);
  for (const v of ["0", "-1", "9223372036854775808", 1.5, 9007199254740992, true]) assert.equal(id.safeParse(v).success,false);
});
test("Registro: no acepta rol, correo inválido ni contraseña corta", () => {
  const valid = {nombre:"Prueba",email:"USER@EXAMPLE.COM",password:"Valid1234!"};
  assert.equal(registerSchema.parse(valid).email,"user@example.com");
  assert.equal(registerSchema.safeParse({...valid,rol:"admin"}).success,false);
  assert.equal(registerSchema.safeParse({...valid,email:"no"}).success,false);
  assert.equal(registerSchema.safeParse({...valid,password:"123"}).success,false);
});
test("Precios: importe no negativo, EUR y enlace Cardmarket", () => {
  const valid = {id_carta:"1",id_fuente:"1",precio:"0.00",url_referencia:"https://www.cardmarket.com/es/Magic"};
  assert.equal(precioSchema.safeParse(valid).success,true);
  for (const precio of [-1, "1.123", "10000000000", "", "NaN"]) assert.equal(precioSchema.safeParse({...valid,precio}).success,false);
  assert.equal(precioSchema.safeParse({...valid,moneda:"USD"}).success,false);
  assert.equal(precioSchema.safeParse({...valid,url_referencia:"https://www.cardmarket.com.example.org"}).success,false);
  assert.equal(precioSchema.safeParse({...valid,url_referencia:"not-url"}).success,false);
});
test("Alertas, nombres y fechas", () => {
  assert.equal(alertaSchema.safeParse({id_carta:1,precio_objetivo:0}).success,false);
  assert.equal(alertaSchema.safeParse({id_carta:1,precio_objetivo:1,id_usuario:2}).success,false);
  assert.equal(cartaSchema.safeParse({id_edicion:1,nombre:"   "}).success,false);
  assert.equal(edicionSchema.safeParse({id_juego:1,codigo:"TEST",nombre:"Test",fecha_lanzamiento:"2026-02-31"}).success,false);
});
