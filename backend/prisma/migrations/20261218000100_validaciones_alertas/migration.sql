-- El historial inicial ya contiene precio_no_negativo y precio_objetivo_positivo.
-- Esta migración amplía las restricciones, sin reescribir migraciones aplicadas.
ALTER TABLE "alerta" ADD COLUMN "fecha_lectura" TIMESTAMPTZ(6);
ALTER TABLE "alerta" ADD CONSTRAINT "alerta_condicion_mvp" CHECK ("tipo_condicion" = 'MENOR_IGUAL');
ALTER TABLE "precio_historico" ADD CONSTRAINT "precio_moneda_eur" CHECK ("moneda" = 'EUR');
ALTER TABLE "juego" ADD CONSTRAINT "juego_nombre_no_vacio" CHECK (length(trim("nombre")) > 0);
ALTER TABLE "edicion" ADD CONSTRAINT "edicion_codigo_no_vacio" CHECK (length(trim("codigo")) > 0);
ALTER TABLE "carta" ADD CONSTRAINT "carta_nombre_no_vacio" CHECK (length(trim("nombre")) > 0);
