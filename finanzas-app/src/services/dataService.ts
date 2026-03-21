import { supabase } from '@/supabaseClient'
import { useAuthStore } from '@/store/authStore'

// Tablas que requieren space_id en cada operación
const SPACE_TABLES = new Set([
  'ingresos', 'gastos_diarios', 'gastos_fijos',
  'ahorros', 'presupuestos', 'tarjetas', 'inversiones',
  'gastos_fijos_historial',
])

function withSpace(table: string, data: any): any {
  if (!SPACE_TABLES.has(table)) return data
  const authStore = useAuthStore()
  if (!authStore.activeSpaceId) throw new Error('No hay espacio activo. Seleccioná uno en Configuración.')
  return { ...data, space_id: authStore.activeSpaceId }
}

export async function insert(table: string, data: any) {
  const { error } = await supabase.from(table).insert([withSpace(table, data)])
  if (error) throw new Error(error.message)
  return true
}

export async function insertAndReturn(table: string, data: any) {
  const { data: result, error } = await supabase
    .from(table).insert([withSpace(table, data)]).select().single()
  if (error) throw new Error(error.message)
  return result
}

export async function update(table: string, id: number, data: any) {
  const { error } = await supabase.from(table).update(data).eq('id', id)
  if (error) throw new Error(error.message)
  return true
}

export async function remove(table: string, id: number) {
  const { error } = await supabase.from(table).delete().eq('id', id)
  if (error) throw new Error(error.message)
  return true
}

export async function select(table: string, filters: Record<string, any> = {}) {
  let query = supabase.from(table).select('*')
  for (const key in filters) {
    query = query.eq(key, filters[key])
  }
  const { data, error } = await query.order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data
}

/** Devuelve gastos_fijos con el monto vigente para el mes indicado.
 *  Si existe historial, usa el último monto cuya vigencia <= primer día del mes.
 *  Gastos sin historial usan su monto actual (compatibilidad hacia atrás). */
export async function selectGastosFijosParaMes(mes: string) {
  const mesDate = `${mes}-01`

  const { data: fijos, error } = await supabase.from('gastos_fijos').select('*')
  if (error) throw new Error(error.message)
  if (!fijos?.length) return []

  const ids = fijos.map((f: any) => f.id)

  const { data: historial } = await supabase
    .from('gastos_fijos_historial')
    .select('*')
    .in('gasto_fijo_id', ids)
    .lte('vigente_desde', mesDate)
    .order('vigente_desde', { ascending: false })

  // Para cada gasto, buscar la entrada más reciente del historial (lista ya ordenada desc)
  return fijos.map((f: any) => {
    const h = (historial ?? []).find((e: any) => e.gasto_fijo_id === f.id)
    return h ? { ...f, monto: h.monto } : f
  })
}

export async function selectByMonth(table: string, campoFecha: string, mes: string) {
  const [y, m] = mes.split('-').map(Number)
  const inicio = `${mes}-01`
  // Primer día del mes siguiente — evita fechas inválidas como "2025-02-31"
  const next = new Date(y, m, 1) // m es 1-based, JS Date months son 0-based → m = mes siguiente
  const fin  = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-01`

  const { data, error } = await supabase
    .from(table)
    .select('*')
    .gte(campoFecha, inicio)
    .lt(campoFecha, fin)
    .order(campoFecha, { ascending: false })
  if (error) throw new Error(error.message)
  return data
}

