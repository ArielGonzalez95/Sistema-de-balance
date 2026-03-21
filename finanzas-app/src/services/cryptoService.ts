const BASE = 'https://api.coingecko.com/api/v3'

export interface CoinPrice {
  id: string
  symbol: string
  name: string
  image: string
  current_price: number
  price_change_percentage_24h: number
  high_24h: number
  low_24h: number
}

export interface CoinSearchResult {
  id: string
  name: string
  symbol: string
  thumb: string
  market_cap_rank: number | null
}

export async function getCoinPrices(ids: string[]): Promise<CoinPrice[]> {
  const res = await fetch(
    `${BASE}/coins/markets?vs_currency=usd&ids=${ids.join(',')}&order=market_cap_desc&sparkline=false`
  )
  if (!res.ok) throw new Error('Error al obtener precios')
  return res.json()
}

export async function getChart24h(id: string): Promise<[number, number][]> {
  const res = await fetch(
    `${BASE}/coins/${id}/market_chart?vs_currency=usd&days=1`
  )
  if (!res.ok) throw new Error('Error al obtener gráfico')
  const data = await res.json()
  return data.prices as [number, number][]
}

export async function searchCoins(query: string): Promise<CoinSearchResult[]> {
  const res = await fetch(`${BASE}/search?query=${encodeURIComponent(query)}`)
  if (!res.ok) throw new Error('Error en búsqueda')
  const data = await res.json()
  return (data.coins ?? []).slice(0, 8)
}
