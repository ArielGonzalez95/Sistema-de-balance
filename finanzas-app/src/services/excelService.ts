import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import { select } from './dataService'

export async function exportarTodo() {
  const wb = XLSX.utils.book_new()

  const tablas = [
    { nombre: 'Ingresos',       tabla: 'ingresos' },
    { nombre: 'Gastos Diarios', tabla: 'gastos_diarios' },
    { nombre: 'Gastos Fijos',   tabla: 'gastos_fijos' },
    { nombre: 'Tarjetas',       tabla: 'tarjetas' },
    { nombre: 'Gastos Tarjeta', tabla: 'gastos_tarjeta' },
    { nombre: 'Presupuestos',   tabla: 'presupuestos' },
    { nombre: 'Ahorros',        tabla: 'ahorros' },
  ]

  for (const { nombre, tabla } of tablas) {
    try {
      const data = await select(tabla)
      const ws = XLSX.utils.json_to_sheet(data && data.length > 0 ? data : [{}])
      XLSX.utils.book_append_sheet(wb, ws, nombre)
    } catch {
      const ws = XLSX.utils.json_to_sheet([{ error: 'No se pudo cargar' }])
      XLSX.utils.book_append_sheet(wb, ws, nombre)
    }
  }

  const fecha = new Date().toISOString().slice(0, 10)
  const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  saveAs(
    new Blob([buffer], { type: 'application/octet-stream' }),
    `finanzas-${fecha}.xlsx`
  )
}
