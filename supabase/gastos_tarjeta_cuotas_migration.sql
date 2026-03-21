-- Agrega cuota_nro para identificar el número de cuota de cada registro
ALTER TABLE gastos_tarjeta
  ADD COLUMN IF NOT EXISTS cuota_nro INTEGER NOT NULL DEFAULT 1;
