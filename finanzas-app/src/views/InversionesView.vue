<template>
  <div class="page">

    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h1 class="page-title"><i class="bi bi-graph-up-arrow me-2" style="color:var(--clr-primary)"></i>Inversiones</h1>
      <button class="btn btn-sm" style="background:var(--clr-primary);color:#fff;border-radius:10px;"
        @click="mostrarForm = !mostrarForm">
        <i :class="mostrarForm ? 'bi bi-x-lg' : 'bi bi-plus-lg'"></i>
      </button>
    </div>

    <!-- Resumen -->
    <div class="row g-2 mb-3">
      <div class="col-6">
        <div class="sum-card" style="border-left:4px solid var(--clr-primary)">
          <div class="sc-label"><i class="bi bi-currency-dollar me-1"></i>Total ARS</div>
          <div class="sc-value text-primary-app">${{ totalARS.toLocaleString() }}</div>
        </div>
      </div>
      <div class="col-6">
        <div class="sum-card" style="border-left:4px solid var(--clr-savings)">
          <div class="sc-label"><i class="bi bi-currency-dollar me-1"></i>Total USD</div>
          <div class="sc-value text-savings">U$D{{ totalUSD.toLocaleString() }}</div>
        </div>
      </div>
    </div>

    <!-- Formulario -->
    <div class="card mb-3" v-if="mostrarForm">
      <div class="card-body">
        <p class="fw-bold mb-3" style="font-size:15px;">{{ editId ? 'Editar inversión' : 'Nueva inversión' }}</p>

        <div class="row g-2 mb-3">
          <div class="col-6">
            <label class="form-label">Tipo</label>
            <select class="form-select" v-model="form.tipo">
              <option v-for="t in tipos" :key="t.value" :value="t.value">{{ t.label }}</option>
            </select>
          </div>
          <div class="col-6">
            <label class="form-label">Moneda</label>
            <select class="form-select" v-model="form.moneda">
              <option value="ARS">ARS $</option>
              <option value="USD">USD U$D</option>
            </select>
          </div>
        </div>

        <div class="mb-3">
          <label class="form-label">Nombre / Descripción</label>
          <input type="text" class="form-control" v-model="form.nombre"
            placeholder="Ej: Plazo fijo Banco Nación, BTC, S&P500..." />
        </div>

        <div class="row g-2 mb-3">
          <div class="col-6">
            <label class="form-label">Monto invertido</label>
            <input type="number" class="form-control" v-model.number="form.monto_invertido"
              placeholder="0" inputmode="decimal" />
          </div>
          <div class="col-6">
            <label class="form-label">Valor actual <span style="font-size:11px;color:var(--clr-muted)">(opcional)</span></label>
            <input type="number" class="form-control" v-model.number="form.monto_actual"
              placeholder="0" inputmode="decimal" />
          </div>
        </div>

        <div class="row g-2 mb-3">
          <div class="col-6">
            <label class="form-label">Tasa % anual <span style="font-size:11px;color:var(--clr-muted)">(opcional)</span></label>
            <input type="number" class="form-control" v-model.number="form.tasa"
              placeholder="Ej: 118" inputmode="decimal" />
          </div>
          <div class="col-6">
            <label class="form-label">Fecha inicio</label>
            <input type="date" class="form-control" v-model="form.fecha_inicio" />
          </div>
        </div>

        <div class="mb-3">
          <label class="form-label">Fecha vencimiento <span style="font-size:11px;color:var(--clr-muted)">(opcional)</span></label>
          <input type="date" class="form-control" v-model="form.fecha_vencimiento" />
        </div>

        <div class="mb-3">
          <label class="form-label">Notas <span style="font-size:11px;color:var(--clr-muted)">(opcional)</span></label>
          <input type="text" class="form-control" v-model="form.notas" placeholder="Detalle adicional" />
        </div>

        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary flex-fill" @click="cancelar">Cancelar</button>
          <button class="btn btn-primary flex-fill" @click="guardar">
            {{ editId ? 'Guardar' : 'Agregar' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Lista agrupada por tipo -->
    <div v-if="inversiones.length === 0 && !cargando" class="empty-state">
      <i class="bi bi-graph-up-arrow"></i>
      No hay inversiones registradas.
    </div>

    <div v-for="(grupo, tipo) in porTipo" :key="tipo" class="mb-3">
      <p class="section-label">
        <i :class="['bi me-1', iconPorTipo(tipo)]"></i>{{ labelTipo(tipo) }}
        <span style="float:right;font-weight:700;" :style="{ color: grupo[0].moneda === 'USD' ? 'var(--clr-savings)' : 'var(--clr-primary)' }">
          {{ grupo[0].moneda === 'USD' ? 'U$D' : '$' }}{{ sumaGrupo(grupo).toLocaleString() }}
        </span>
      </p>

      <div v-for="inv in grupo" :key="inv.id" class="fin-item">
        <div style="flex:1;min-width:0;">
          <div class="fi-main">{{ inv.nombre }}</div>
          <div class="fi-sub">
            <span v-if="inv.tasa" class="me-2">{{ inv.tasa }}% anual</span>
            <span v-if="inv.fecha_vencimiento" :class="venceProximo(inv.fecha_vencimiento) ? 'text-warning-inv' : ''">
              Vence {{ inv.fecha_vencimiento }}
              <span v-if="venceProximo(inv.fecha_vencimiento)"> ⚠️</span>
            </span>
            <span v-if="inv.fecha_inicio && !inv.fecha_vencimiento">Desde {{ inv.fecha_inicio }}</span>
          </div>
          <div v-if="rendimiento(inv) !== null" class="fi-sub" style="margin-top:2px;">
            <span :class="rendimiento(inv)! >= 0 ? 'text-income' : 'text-expense'" style="font-weight:600;font-size:12px;">
              {{ rendimiento(inv)! >= 0 ? '+' : '' }}{{ inv.moneda === 'USD' ? 'U$D' : '$' }}{{ Math.abs(rendimiento(inv)!).toLocaleString() }}
              ({{ pctRendimiento(inv) }}%)
            </span>
          </div>
        </div>
        <div class="d-flex align-items-center gap-2 ms-2">
          <div class="text-end">
            <div style="font-weight:700;font-size:15px;" :style="{ color: inv.moneda === 'USD' ? 'var(--clr-savings)' : 'var(--clr-primary)' }">
              {{ inv.moneda === 'USD' ? 'U$D' : '$' }}{{ Number(inv.monto_actual ?? inv.monto_invertido).toLocaleString() }}
            </div>
            <div v-if="inv.monto_actual && inv.monto_actual !== inv.monto_invertido" style="font-size:11px;color:var(--clr-muted);">
              inv. {{ inv.moneda === 'USD' ? 'U$D' : '$' }}{{ Number(inv.monto_invertido).toLocaleString() }}
            </div>
          </div>
          <button class="btn btn-icon btn-outline-secondary" @click="editar(inv)">
            <i class="bi bi-pencil" style="font-size:12px;"></i>
          </button>
          <button class="btn btn-icon btn-outline-danger" @click="eliminar(inv.id)">
            <i class="bi bi-trash" style="font-size:12px;"></i>
          </button>
        </div>
      </div>
    </div>

    <NavbarMobile />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import NavbarMobile from '@/components/NavbarMobile.vue'
import { insert, update, remove, select } from '@/services/dataService'
import { useToast, mensajeAmigable } from '@/composables/useToast'

const toast = useToast()

interface Inversion {
  id: number
  tipo: string
  nombre: string
  monto_invertido: number
  monto_actual?: number | null
  moneda: string
  tasa?: number | null
  fecha_inicio?: string
  fecha_vencimiento?: string | null
  notas?: string
}

const tipos = [
  { value: 'plazo_fijo', label: 'Plazo Fijo'  },
  { value: 'fci',        label: 'FCI / Fondo'  },
  { value: 'bono',       label: 'Bono'          },
  { value: 'accion',     label: 'Acción'        },
  { value: 'crypto',     label: 'Cripto'        },
  { value: 'otro',       label: 'Otro'          },
]

const hoy = new Date().toISOString().slice(0, 10)
const inversiones = ref<Inversion[]>([])
const cargando = ref(false)
const mostrarForm = ref(false)
const editId = ref<number | null>(null)

const emptyForm = () => ({
  tipo: 'plazo_fijo',
  nombre: '',
  monto_invertido: 0,
  monto_actual: null as number | null,
  moneda: 'ARS',
  tasa: null as number | null,
  fecha_inicio: hoy,
  fecha_vencimiento: '',
  notas: '',
})

const form = ref(emptyForm())

// ── Totales ──────────────────────────────────────────────────────────────────
const totalARS = computed(() =>
  inversiones.value
    .filter(i => i.moneda === 'ARS')
    .reduce((s, i) => s + Number(i.monto_actual ?? i.monto_invertido), 0)
)
const totalUSD = computed(() =>
  inversiones.value
    .filter(i => i.moneda === 'USD')
    .reduce((s, i) => s + Number(i.monto_actual ?? i.monto_invertido), 0)
)

// ── Agrupado por tipo ─────────────────────────────────────────────────────────
const porTipo = computed(() => {
  const map: Record<string, Inversion[]> = {}
  for (const inv of inversiones.value) {
    if (!map[inv.tipo]) map[inv.tipo] = []
    map[inv.tipo].push(inv)
  }
  return map
})

function sumaGrupo(grupo: Inversion[]) {
  return grupo.reduce((s, i) => s + Number(i.monto_actual ?? i.monto_invertido), 0)
}

function labelTipo(tipo: string) {
  return tipos.find(t => t.value === tipo)?.label ?? tipo
}

function iconPorTipo(tipo: string) {
  const map: Record<string, string> = {
    plazo_fijo: 'bi-bank',
    fci:        'bi-briefcase',
    bono:       'bi-file-earmark-text',
    accion:     'bi-bar-chart-line',
    crypto:     'bi-currency-bitcoin',
    otro:       'bi-three-dots',
  }
  return map[tipo] ?? 'bi-cash'
}

function rendimiento(inv: Inversion) {
  if (!inv.monto_actual || inv.monto_actual === inv.monto_invertido) return null
  return Number(inv.monto_actual) - Number(inv.monto_invertido)
}

function pctRendimiento(inv: Inversion) {
  const r = rendimiento(inv)
  if (r === null || !inv.monto_invertido) return 0
  return Math.round((r / Number(inv.monto_invertido)) * 100)
}

function venceProximo(fecha: string) {
  const diff = (new Date(fecha).getTime() - Date.now()) / 86400000
  return diff >= 0 && diff <= 7
}

// ── CRUD ──────────────────────────────────────────────────────────────────────
onMounted(cargar)

async function cargar() {
  cargando.value = true
  try { inversiones.value = (await select('inversiones')) ?? [] }
  catch (e) { console.error(e) }
  finally { cargando.value = false }
}

async function guardar() {
  if (!form.value.nombre.trim())          { toast.warning('Ingresá un nombre'); return }
  if (!form.value.monto_invertido || form.value.monto_invertido <= 0) { toast.warning('Monto inválido'); return }

  const payload: any = {
    tipo:            form.value.tipo,
    nombre:          form.value.nombre.trim(),
    monto_invertido: form.value.monto_invertido,
    monto_actual:    form.value.monto_actual || null,
    moneda:          form.value.moneda,
    tasa:            form.value.tasa || null,
    fecha_inicio:    form.value.fecha_inicio || null,
    fecha_vencimiento: form.value.fecha_vencimiento || null,
    notas:           form.value.notas || null,
  }

  try {
    if (editId.value) await update('inversiones', editId.value, payload)
    else              await insert('inversiones', payload)
    cancelar()
    await cargar()
    toast.success(editId.value ? 'Inversión actualizada.' : 'Inversión agregada.')
  } catch (e: any) {
    toast.error(mensajeAmigable(e))
  }
}

function editar(inv: Inversion) {
  editId.value = inv.id
  form.value = {
    tipo:             inv.tipo,
    nombre:           inv.nombre,
    monto_invertido:  inv.monto_invertido,
    monto_actual:     inv.monto_actual ?? null,
    moneda:           inv.moneda,
    tasa:             inv.tasa ?? null,
    fecha_inicio:     inv.fecha_inicio ?? hoy,
    fecha_vencimiento: inv.fecha_vencimiento ?? '',
    notas:            inv.notas ?? '',
  }
  mostrarForm.value = true
}

async function eliminar(id: number) {
  if (!confirm('¿Eliminar esta inversión?')) return
  try { await remove('inversiones', id); await cargar() }
  catch (e: any) { toast.error(mensajeAmigable(e)) }
}

function cancelar() {
  mostrarForm.value = false
  editId.value = null
  form.value = emptyForm()
}
</script>

<style scoped>
.text-warning-inv { color: var(--clr-warning); }
.text-primary-app { color: var(--clr-primary); }
.text-income      { color: var(--clr-income);  }
.text-expense     { color: var(--clr-expense); }
</style>
