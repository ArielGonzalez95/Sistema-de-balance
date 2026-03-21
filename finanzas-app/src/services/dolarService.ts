export interface Cotizacion {
  moneda: string
  casa: string
  nombre: string
  compra: number
  venta: number
  fechaActualizacion: string
}

export async function getDolarBlue(): Promise<Cotizacion> {
  const res = await fetch('https://dolarapi.com/v1/dolares/blue')
  if (!res.ok) throw new Error('No se pudo obtener la cotización del dólar')
  return res.json()
}

export async function getDolarOficial(): Promise<Cotizacion> {
  const res = await fetch('https://dolarapi.com/v1/dolares/oficial')
  if (!res.ok) throw new Error('No se pudo obtener la cotización oficial')
  return res.json()
}

export async function getDolarCripto(): Promise<Cotizacion> {
  const res = await fetch('https://dolarapi.com/v1/dolares/cripto')
  if (!res.ok) throw new Error('No se pudo obtener la cotización cripto')
  return res.json()
}
