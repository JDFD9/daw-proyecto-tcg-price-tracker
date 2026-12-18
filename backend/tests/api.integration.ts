import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { app } from "../src/app";
import { prisma } from "../src/config/prisma";

test("Flujo REST completo, RBAC, propiedad, validaciones y CHECK", async () => {
  // Ejecutar exclusivamente con la BD dedicada de pruebas, migrada y sembrada.
  if (process.env.SEED_DEMO !== "true" || process.env.NODE_ENV === "production") throw new Error("Usa una BD de pruebas y SEED_DEMO=true");
  const server = app.listen(0,"127.0.0.1");
  await once(server,"listening");
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("No se pudo iniciar servidor");
  const base = `http://127.0.0.1:${address.port}/api`;
  async function req(method: string,path: string,status: number,body?: unknown,token?: string) {
    const response = await fetch(base+path,{method,headers:{"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});
    const result = status===204 ? null : await response.json();
    assert.equal(response.status,status,`${method} ${path}: ${JSON.stringify(result)}`);
    if (status>=400) { assert.equal(result.status,status); assert.match(response.headers.get("content-type")||"",/application\/problem\+json/); }
    return result?.data;
  }
  const suffix = Date.now().toString();
  try {
    await req("GET","/health",200);
    const gameList = await req("GET","/juegos",200); assert.ok(gameList.length>=10);
    const editions = await req("GET","/ediciones",200); assert.ok(editions.length>=10);
    const cards = await req("GET","/cartas",200); assert.ok(cards.length>=20);
    const sources = await req("GET","/fuentes",200); assert.equal(sources.length,1);
    const card = cards[0].id_carta, source = sources[0].id_fuente;
    await req("GET",`/cartas/${card}/precios`,200);
    await req("GET","/cartas/no-es-id",422);
    await req("GET","/cartas/9223372036854775807",404);
    await req("GET","/seguimientos",401);
    await req("POST","/auth/register",422,{nombre:"Test",email:"bad",password:"a"});
    const created = await req("POST","/auth/register",201,{nombre:"Prueba",email:`test-${suffix}@example.com`,password:"Testing123!"});
    assert.equal(created.rol,"user"); assert.ok(!("password_hash" in created));
    const user = (await req("POST","/auth/login",200,{email:created.email,password:"Testing123!"})).token;
    const admin = (await req("POST","/auth/login",200,{email:"admin@cifpaviles.es",password:"Admin1234!"})).token;
    const other = (await req("POST","/auth/login",200,{email:"user2@cifpaviles.es",password:"User1234!"})).token;
    await req("POST","/auth/login",401,{email:created.email,password:"incorrecta"});
    // Simula un error de configuración únicamente en el proceso de pruebas, sin ruta artificial.
    const realSecret = process.env.JWT_SECRET;
    try {
      process.env.JWT_SECRET = "invalid";
      await req("POST","/auth/login",500,{email:created.email,password:"Testing123!"});
    } finally { if (realSecret === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = realSecret; }

    await req("POST","/auth/register",409,{nombre:"Prueba",email:created.email,password:"Testing123!"});
    await req("POST","/juegos",403,{nombre:"Prohibido"},user);
    await req("POST","/juegos",422,{nombre:""},admin);
    const game = await req("POST","/juegos",201,{nombre:`Test ${suffix}`},admin);
    const edition = await req("POST","/ediciones",201,{id_juego:game.id_juego,codigo:"TEST",nombre:"Test"},admin);
    const newCard = await req("POST","/cartas",201,{id_edicion:edition.id_edicion,nombre:"Test"},admin);
    await req("PUT",`/cartas/${newCard.id_carta}`,200,{rareza:"Rara"},admin);
    await req("GET",`/cartas?id_juego=${game.id_juego}&q=Test`,200);
    const follow = await req("POST","/seguimientos",201,{id_carta:card},user);
    await req("POST","/seguimientos",409,{id_carta:card},user);
    await req("DELETE",`/seguimientos/${follow.id_seguimiento}`,403,undefined,other);
    await req("PUT",`/seguimientos/${follow.id_seguimiento}`,200,{notificaciones_activas:false},user);
    await req("DELETE",`/seguimientos/${follow.id_seguimiento}`,204,undefined,user);
    const alert = await req("POST","/alertas",201,{id_carta:newCard.id_carta,precio_objetivo:"5.00"},user);
    assert.equal(alert.estado,"SIN_ACTIVAR");
    await req("PUT",`/alertas/${alert.id_alerta}`,403,{activa:false},other);
    await req("POST","/precios",422,{id_carta:newCard.id_carta,id_fuente:source,precio:-1,url_referencia:"https://www.cardmarket.com"},admin);
    const price = await req("POST","/precios",201,{id_carta:newCard.id_carta,id_fuente:source,precio:"3.50",url_referencia:"https://www.cardmarket.com"},admin);
    assert.equal((await req("GET",`/alertas/${alert.id_alerta}`,200,undefined,user)).estado,"PENDIENTE");
    assert.equal((await req("PATCH",`/alertas/${alert.id_alerta}/lectura`,200,undefined,user)).estado,"CONSULTADA");
    await req("DELETE",`/juegos/${game.id_juego}`,409,undefined,admin);
    // Las restricciones SQL se comprueban directamente, no solo en Zod.
    await assert.rejects(prisma.precioHistorico.create({data:{id_carta:BigInt(newCard.id_carta),id_fuente:BigInt(source),precio:"-1",url_referencia:"https://www.cardmarket.com"}}));
    await assert.rejects(prisma.alerta.create({data:{id_usuario:BigInt(created.id),id_carta:BigInt(newCard.id_carta),precio_objetivo:"0"}}));
    await assert.rejects(prisma.alerta.create({data:{id_usuario:BigInt(created.id),id_carta:BigInt(newCard.id_carta),precio_objetivo:"1",tipo_condicion:"INVALIDA"}}));
    const bad = await fetch(base+"/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:"{"});
    assert.equal(bad.status,400);
    await req("GET","/usuarios",403,undefined,user);
    const users = await req("GET","/usuarios",200,undefined,admin);
    assert.ok(users.every((u:object)=>!("password_hash" in u)));
    await req("GET","/fuentes/todas",200,undefined,admin);
    await req("DELETE",`/alertas/${alert.id_alerta}`,204,undefined,user);
    await req("DELETE",`/precios/${price.id_precio}`,204,undefined,admin);
    await req("DELETE",`/cartas/${newCard.id_carta}`,204,undefined,admin);
    await req("DELETE",`/ediciones/${edition.id_edicion}`,204,undefined,admin);
    await req("DELETE",`/juegos/${game.id_juego}`,204,undefined,admin);
    await prisma.usuario.delete({where:{id_usuario:BigInt(created.id)}});
  } finally { await new Promise<void>(resolve=>server.close(()=>resolve())); await prisma.$disconnect(); }
});
