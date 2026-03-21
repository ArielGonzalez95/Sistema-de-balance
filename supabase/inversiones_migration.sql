-- Tabla de inversiones
CREATE TABLE IF NOT EXISTS public.inversiones (
  id                 bigserial PRIMARY KEY,
  space_id           uuid NOT NULL REFERENCES public.spaces(id) ON DELETE CASCADE,
  tipo               text NOT NULL DEFAULT 'otro',
  nombre             text NOT NULL,
  monto_invertido    numeric NOT NULL,
  monto_actual       numeric,
  moneda             text NOT NULL DEFAULT 'ARS',
  tasa               numeric,
  fecha_inicio       date,
  fecha_vencimiento  date,
  notas              text,
  created_at         timestamptz NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.inversiones ENABLE ROW LEVEL SECURITY;

CREATE POLICY "inversiones_space_members" ON public.inversiones
  USING (
    space_id IN (
      SELECT space_id FROM public.space_members WHERE user_id = auth.uid()
    )
  );
