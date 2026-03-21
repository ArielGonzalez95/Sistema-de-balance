<template>
  <div class="page">

    <h1 class="page-title mb-4"><i class="bi bi-gear me-2" style="color:var(--clr-muted)"></i>Configuración</h1>

    <!-- Cotización dólar -->
    <p class="section-label">Cotización dólar</p>
    <div class="card mb-3">
      <div class="card-body">
        <div v-if="dolar" class="d-flex justify-content-between">
          <div>
            <div style="font-size:13px;font-weight:700;color:var(--clr-text)">Dólar Blue</div>
            <div style="font-size:12px;color:var(--clr-muted)">{{ formatFecha(dolar.fechaActualizacion) }}</div>
          </div>
          <div class="text-end">
            <div style="font-size:13px;color:var(--clr-muted)">Compra: <strong style="color:var(--clr-text)">${{ dolar.compra }}</strong></div>
            <div style="font-size:13px;color:var(--clr-muted)">Venta: <strong style="color:var(--clr-income)">${{ dolar.venta }}</strong></div>
          </div>
        </div>
        <div v-else-if="cargandoDolar" style="font-size:13px;color:var(--clr-muted)">Cargando...</div>
        <div v-else style="font-size:13px;color:var(--clr-expense)">No se pudo cargar la cotización.</div>
        <button class="btn btn-sm btn-outline-secondary mt-2 w-100" style="border-radius:8px;" @click="cargarDolar">
          <i class="bi bi-arrow-clockwise me-1"></i>Actualizar
        </button>
      </div>
    </div>

    <!-- Exportar -->
    <p class="section-label">Datos</p>
    <div class="card mb-3">
      <div class="card-body">
        <p style="font-size:13px;color:var(--clr-muted);margin-bottom:12px;">
          Exportá toda tu información en un archivo Excel con una hoja por cada sección.
        </p>
        <button class="btn btn-primary w-100 mb-2" @click="exportar" :disabled="exportando">
          <i class="bi bi-file-earmark-excel me-2"></i>
          {{ exportando ? 'Generando...' : 'Exportar todo a Excel' }}
        </button>
        <div v-if="exportOk" style="font-size:13px;color:var(--clr-income);text-align:center;margin-top:6px;">
          <i class="bi bi-check-circle me-1"></i>Archivo descargado correctamente
        </div>
        <div v-if="exportError" style="font-size:13px;color:var(--clr-expense);text-align:center;margin-top:6px;">
          <i class="bi bi-exclamation-circle me-1"></i>{{ exportError }}
        </div>
      </div>
    </div>

    <!-- Resumen de tablas -->
    <p class="section-label">Resumen de datos</p>
    <div class="card mb-3">
      <div class="card-body" style="padding:8px 14px!important;">
        <div v-for="t in resumenTablas" :key="t.label" class="d-flex justify-content-between py-2"
          style="border-bottom:1px solid var(--clr-border);">
          <span style="font-size:13px;color:var(--clr-text)">{{ t.label }}</span>
          <span style="font-size:13px;font-weight:700;color:var(--clr-primary)">{{ t.cantidad }} registros</span>
        </div>
      </div>
    </div>

    <!-- Acerca de -->
    <p class="section-label">Acerca de</p>
    <div class="card mb-3">
      <div class="card-body" style="text-align:center;">
        <div style="font-size:28px;margin-bottom:6px;">💰</div>
        <div style="font-weight:700;color:var(--clr-text);">Garfios Financieros</div>
        <div style="font-size:12px;color:var(--clr-muted);margin-top:4px;">Tu control de finanzas personal</div>
      </div>
    </div>

    <NavbarMobile />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import NavbarMobile from '@/components/NavbarMobile.vue'
import { exportarTodo } from '@/services/excelService'
import { getDolarBlue, type Cotizacion } from '@/services/dolarService'
import { select } from '@/services/dataService'

const dolar = ref<Cotizacion | null>(null)
const cargandoDolar = ref(true)
const exportando = ref(false)
const exportOk = ref(false)
const exportError = ref('')

interface ResumenTabla { label: string; cantidad: number }
const resumenTablas = ref<ResumenTabla[]>([])

onMounted(async () => {
  await Promise.all([cargarDolar(), cargarResumen()])
})

async function cargarDolar() {
  cargandoDolar.value = true
  try { dolar.value = await getDolarBlue() }
  catch { dolar.value = null }
  finally { cargandoDolar.value = false }
}

async function cargarResumen() {
  const tablas = [
    { label: 'Ingresos',        tabla: 'ingresos' },
    { label: 'Gastos diarios',  tabla: 'gastos_diarios' },
    { label: 'Gastos fijos',    tabla: 'gastos_fijos' },
    { label: 'Tarjetas',        tabla: 'tarjetas' },
    { label: 'Gastos tarjeta',  tabla: 'gastos_tarjeta' },
    { label: 'Presupuestos',    tabla: 'presupuestos' },
    { label: 'Ahorros',         tabla: 'ahorros' },
  ]
  resumenTablas.value = await Promise.all(tablas.map(async ({ label, tabla }) => {
    try {
      const data = await select(tabla)
      return { label, cantidad: data?.length ?? 0 }
    } catch { return { label, cantidad: 0 } }
  }))
}

async function exportar() {
  exportando.value = true
  exportOk.value = false
  exportError.value = ''
  try {
    await exportarTodo()
    exportOk.value = true
    setTimeout(() => exportOk.value = false, 4000)
  } catch (e: any) {
    exportError.value = e.message || 'Error al exportar'
  } finally {
    exportando.value = false
  }
}

function formatFecha(f: string) {
  return new Date(f).toLocaleString('es-AR', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' })
}
</script>
