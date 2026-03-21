import { supabase } from '@/supabaseClient'
import { useAuthStore } from '@/store/authStore'

// Tablas que requieren space_id en cada operación
const SPACE_TABLES = new Set([
  'ingresos', 'gastos_diarios', 'gastos_fijos',
  'ahorros', 'presupuestos', 'tarjetas', 'inversiones',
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

export async function selectByMonth(table: string, campoFecha: string, mes: string) {
  const inicio = `${mes}-01`
  const fin   = `${mes}-31`
  const { data, error } = await supabase
    .from(table)
    .select('*')
    .gte(campoFecha, inicio)
    .lte(campoFecha, fin)
    .order(campoFecha, { ascending: false })
  if (error) throw new Error(error.message)
  return data
}

