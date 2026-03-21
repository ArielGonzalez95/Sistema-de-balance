<template>
  <div class="page">

    <!-- Header -->
    <h1 class="page-title mb-3"><i class="bi bi-receipt me-2" style="color:var(--clr-warning)"></i>Gastos fijos</h1>

    <!-- FAB -->
    <button class="fab-add" style="background:var(--clr-warning);" @click="abrirNuevo">
      <i class="bi bi-plus-lg"></i>
    </button>

    <!-- Total mensual -->
    <div class="sum-card mb-3" style="border-left:4px solid var(--clr-warning)">
      <div class="sc-label">Total mensual estimado</div>
      <div class="sc-value" style="color:var(--clr-warning)">${{ totalMensual }}</div>
    </div>

    <!-- Alertas de actualización -->
    <div v-if="gastosParaActualizar.length > 0" class="alerta-update mb-3">
      <div class="d-flex align-items-center gap-2 mb-2">
        <i class="bi bi-exclamation-triangle-fill" style="color:#d97706;"></i>
        <span style="font-size:13px;font-weight:700;color:var(--clr-text);">
          {{ gastosParaActualizar.length === 1 ? '1 gasto necesita actualización de monto' : `${gastosParaActualizar.length} gastos necesitan actualización` }}
        </span>
      </div>
      <div v-for="g in gastosParaActualizar" :key="g.id" class="d-flex justify-content-between align-items-center mb-1">
        <span style="font-size:13px;color:var(--clr-muted);">{{ g.nombre }}</span>
        <button class="btn btn-sm" style="background:#d97706;color:#fff;border-radius:8px;font-size:12px;padding:4px 10px;"
          @click="abrirActualizacion(g)">
          Actualizar precio
        </button>
      </div>
    </div>

    <!-- Lista -->
    <p class="section-label">Listado</p>

    <div class="empty-state" v-if="gastos.length === 0">
      <i class="bi bi-receipt"></i>
      No hay gastos fijos registrados.
    </div>

    <div v-for="g in gastos" :key="g.id" class="card mb-2">
      <div class="card-body" style="padding:12px 14px!important;">
        <!-- Fila principal -->
        <div class="d-flex align-items-start gap-2">
          <div class="period-badge" :style="badgeStyle(g.periodicidad)">
            {{ g.periodicidad?.slice(0,3) }}
          </div>
          <div style="flex:1;min-width:0;">
            <div class="d-flex align-items-center gap-1">
              <span class="fi-main">{{ g.nombre }}</span>
              <span v-if="necesitaActualizacion(g)" class="badge-warn">⚠ actualizar</span>
            </div>
            <div class="fi-sub">
              Desde {{ g.fecha_inicio }}
              <span v-if="g.periodo_meses" style="margin-left:6px;">
                · actualiza cada {{ labelPeriodo(g.periodo_meses) }}
              </span>
            </div>
          </div>
          <div class="d-flex align-items-center gap-1">
            <span style="color:var(--clr-warning);font-weight:700;font-size:14px;">${{ Number(g.monto).toLocaleString() }}</span>
            <button class="btn btn-icon btn-outline-secondary" @click="editar(g)">
              <i class="bi bi-pencil" style="font-size:12px;"></i>
            </button>
            <button class="btn btn-icon btn-outline-danger" @click="eliminar(g.id)">
              <i class="bi bi-trash" style="font-size:12px;"></i>
            </button>
            <button class="btn btn-icon btn-outline-secondary" @click="toggleHistorial(g.id)"
              v-if="historialPorGasto(g.id).length > 0">
              <i :class="expandido === g.id ? 'bi bi-chevron-up' : 'bi bi-chevron-down'" style="font-size:11px;"></i>
            </button>
          </div>
        </div>

        <!-- Historial desplegable -->
        <div v-if="expandido === g.id && historialPorGasto(g.id).length > 0"
          style="margin-top:10px;padding-top:10px;border-top:1px solid var(--clr-border);">
          <p style="font-size:11px;font-weight:700;color:var(--clr-muted);margin-bottom:6px;text-transform:uppercase;letter-spacing:.04em;">
            Historial de montos
          </p>
          <div v-for="h in historialPorGasto(g.id)" :key="h.id"
            class="d-flex justify-content-between" style="padding:3px 0;border-bottom:1px solid var(--clr-border);">
            <span style="font-size:12px;color:var(--clr-muted);">Desde {{ formatFecha(h.vigente_desde) }}</span>
            <span style="font-size:12px;font-weight:700;color:var(--clr-text);">${{ Number(h.monto).toLocaleString() }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal: Nuevo / Editar gasto fijo -->
    <div class="overlay-bg" v-if="showForm" @click.self="showForm = false">
      <div class="bottom-sheet">
        <div class="sheet-handle"></div>
        <p class="fw-bold mb-3" style="font-size:16px;">{{ editId ? 'Editar gasto fijo' : 'Nuevo gasto fijo' }}</p>

        <div class="mb-3">
          <label class="form-label">Nombre</label>
          <input type="text" class="form-control" v-model="form.nombre" placeholder="Ej: Alquiler" />
        </div>

        <div class="mb-3">
          <label class="form-label">Monto</label>
          <input type="number" class="form-control" v-model.number="form.monto" placeholder="Ej: 65000" inputmode="decimal" />
        </div>

        <div class="mb-3">
          <label class="form-label">Periodicidad</label>
          <select class="form-select" v-model="form.periodicidad">
            <option disabled value="">Seleccionar</option>
            <option>Mensual</option>
            <option>Semanal</option>
            <option>Anual</option>
          </select>
        </div>

        <div class="mb-3">
          <label class="form-label">Período de actualización de precio</label>
          <select class="form-select" v-model.number="form.periodo_meses">
            <option :value="null">Sin actualización automática</option>
            <option :value="1">Cada 1 mes</option>
            <option :value="2">Cada 2 meses</option>
            <option :value="3">Cada 3 meses (trimestral)</option>
            <option :value="6">Cada 6 meses (semestral)</option>
            <option :value="12">Cada año</option>
          </select>
        </div>

        <div class="mb-3">
          <label class="form-label">Fecha de inicio</label>
          <input type="date" class="form-control" v-model="form.fecha_inicio" />
        </div>

        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary flex-fill" @click="showForm = false">Cancelar</button>
          <button class="btn btn-primary flex-fill" @click="guardar">
            {{ editId ? 'Guardar' : 'Agregar' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal: Actualizar monto -->
    <div class="overlay-bg" v-if="showActualizacion" @click.self="showActualizacion = false">
      <div class="bottom-sheet">
        <div class="sheet-handle"></div>
        <p class="fw-bold mb-1" style="font-size:16px;">Actualizar precio</p>
        <p style="font-size:13px;color:var(--clr-muted);margin-bottom:16px;">
          {{ gastoActualizando?.nombre }} — actual: ${{ Number(gastoActualizando?.monto).toLocaleString() }}
        </p>

        <div class="mb-3">
          <label class="form-label">Nuevo monto</label>
          <input type="number" class="form-control" v-model.number="nuevoMonto"
            :placeholder="`Ej: ${Math.round((gastoActualizando?.monto ?? 0) * 1.1).toLocaleString()}`" inputmode="decimal" />
        </div>

        <div class="mb-3">
          <label class="form-label">Vigente desde</label>
          <input type="date" class="form-control" v-model="fechaVigencia" />
        </div>

        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary flex-fill" @click="showActualizacion = false">Cancelar</button>
          <button class="btn btn-primary flex-fill" @click="confirmarActualizacion">Confirmar</button>
        </div>
      </div>
    </div>

    <NavbarMobile />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import NavbarMobile from '@/components/NavbarMobile.vue'
import { insert, insertAndReturn, update, remove, select } from '@/services/dataService'
import { useToast, mensajeAmigable } from '@/composables/useToast'
import { supabase } from '@/supabaseClient'

const toast = useToast()

interface GastoFijo {
  id: number; nombre: string; monto: number
  periodicidad: string; fecha_inicio: string; periodo_meses: number | null
}
interface Historial {
  id: number; gasto_fijo_id: number; monto: number; vigente_desde: string
}

const gastos     = ref<GastoFijo[]>([])
const historial  = ref<Historial[]>([])
const showForm   = ref(false)
const editId     = ref<number | null>(null)
const expandido  = ref<number | null>(null)
const hoy        = new Date().toISOString().slice(0, 10)
const primerDiaMes = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-01`

const form = ref({ nombre: '', monto: 0, periodicidad: '', periodo_meses: null as number | null, fecha_inicio: hoy })

// Actualización de monto
const showActualizacion  = ref(false)
const gastoActualizando  = ref<GastoFijo | null>(null)
const nuevoMonto         = ref(0)
const fechaVigencia      = ref(primerDiaMes)

const totalMensual = computed(() =>
  gastos.value.reduce((a, g) => {
    if (g.periodicidad === 'Mensual') return a + g.monto
    if (g.periodicidad === 'Semanal') return a + g.monto * 4.3
    if (g.periodicidad === 'Anual')   return a + g.monto / 12
    return a
  }, 0).toFixed(0)
)

const gastosParaActualizar = computed(() =>
  gastos.value.filter(g => necesitaActualizacion(g))
)

function necesitaActualizacion(g: GastoFijo): boolean {
  if (!g.periodo_meses) return false
  const entradas = historialPorGasto(g.id)
  const desde = entradas.length > 0 ? entradas[0].vigente_desde : g.fecha_inicio
  const [y, m] = desde.split('-').map(Number)
  const proxima = new Date(y, m - 1 + g.periodo_meses, 1)
  return proxima <= new Date()
}

function historialPorGasto(id: number): Historial[] {
  return historial.value
    .filter(h => h.gasto_fijo_id === id)
    .sort((a, b) => b.vigente_desde.localeCompare(a.vigente_desde))
}

onMounted(cargar)

async function cargar() {
  try {
    gastos.value = (await select('gastos_fijos')) ?? []
    const ids = gastos.value.map(g => g.id)
    if (ids.length > 0) {
      const { data } = await supabase
        .from('gastos_fijos_historial').select('*')
        .in('gasto_fijo_id', ids)
        .order('vigente_desde', { ascending: false })
      historial.value = data ?? []
    }
  } catch (e) { console.error(e) }
}

function abrirNuevo() {
  editId.value = null
  form.value = { nombre: '', monto: 0, periodicidad: '', periodo_meses: null, fecha_inicio: hoy }
  showForm.value = true
}

function editar(g: GastoFijo) {
  editId.value = g.id
  form.value = { nombre: g.nombre, monto: g.monto, periodicidad: g.periodicidad, periodo_meses: g.periodo_meses ?? null, fecha_inicio: g.fecha_inicio }
  showForm.value = true
}

async function guardar() {
  if (!form.value.nombre.trim())   { toast.warning('Ingresá un nombre'); return }
  if (!form.value.monto || form.value.monto <= 0) { toast.warning('Monto inválido'); return }
  if (!form.value.periodicidad)    { toast.warning('Seleccioná la periodicidad'); return }

  const payload = {
    nombre: form.value.nombre.trim(),
    monto: form.value.monto,
    periodicidad: form.value.periodicidad,
    periodo_meses: form.value.periodo_meses || null,
    fecha_inicio: form.value.fecha_inicio,
  }
  try {
    if (editId.value) {
      await update('gastos_fijos', editId.value, payload)
    } else {
      const nuevo = await insertAndReturn('gastos_fijos', payload)
      // Registrar monto inicial en historial
      if (nuevo?.id) {
        await insert('gastos_fijos_historial', {
          gasto_fijo_id: nuevo.id,
          monto: form.value.monto,
          vigente_desde: form.value.fecha_inicio,
        })
      }
    }
    showForm.value = false
    await cargar()
  } catch (e: any) { toast.error(mensajeAmigable(e)) }
}

function abrirActualizacion(g: GastoFijo) {
  gastoActualizando.value = g
  nuevoMonto.value = 0
  fechaVigencia.value = primerDiaMes
  showActualizacion.value = true
}

async function confirmarActualizacion() {
  if (!nuevoMonto.value || nuevoMonto.value <= 0) { toast.warning('Ingresá el nuevo monto'); return }
  if (!gastoActualizando.value) return
  try {
    await insert('gastos_fijos_historial', {
      gasto_fijo_id: gastoActualizando.value.id,
      monto: nuevoMonto.value,
      vigente_desde: fechaVigencia.value,
    })
    await update('gastos_fijos', gastoActualizando.value.id, { monto: nuevoMonto.value })
    showActualizacion.value = false
    toast.success('Monto actualizado')
    await cargar()
  } catch (e: any) { toast.error(mensajeAmigable(e)) }
}

async function eliminar(id: number) {
  if (!confirm('¿Eliminar este gasto fijo?')) return
  try { await remove('gastos_fijos', id); await cargar() }
  catch (e: any) { toast.error(mensajeAmigable(e)) }
}

function toggleHistorial(id: number) {
  expandido.value = expandido.value === id ? null : id
}

function badgeStyle(p: string) {
  const colors: Record<string, string> = { Mensual: '#d97706', Semanal: '#7c3aed', Anual: '#0284c7' }
  return `background:${colors[p] || '#64748b'};color:#fff;`
}

function labelPeriodo(n: number): string {
  if (n === 1)  return '1 mes'
  if (n === 12) return '1 año'
  return `${n} meses`
}

function formatFecha(f: string) {
  const [y, m] = f.split('-')
  const meses = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic']
  return `${meses[parseInt(m) - 1]} ${y}`
}
</script>

<style scoped>
.period-badge {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 700;
  flex-shrink: 0;
}
.badge-warn {
  font-size: 11px;
  font-weight: 700;
  color: #d97706;
  background: rgba(217,119,6,.12);
  border-radius: 6px;
  padding: 2px 6px;
}
.alerta-update {
  background: rgba(217,119,6,.08);
  border: 1px solid rgba(217,119,6,.25);
  border-radius: 12px;
  padding: 12px 14px;
}
</style>
