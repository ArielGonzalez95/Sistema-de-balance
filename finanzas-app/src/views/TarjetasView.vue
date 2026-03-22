<template>
  <div class="page">

    <!-- Header -->
    <h1 class="page-title mb-3"><i class="bi bi-credit-card me-2" style="color:var(--clr-primary)"></i>Tarjetas</h1>

    <!-- FAB -->
    <button class="fab-add" style="background:var(--clr-primary);" @click="abrirFormTarjeta()">
      <i class="bi bi-plus-lg"></i>
    </button>

    <!-- Mes selector (sin límite de mes actual — necesario para ver cuotas futuras) -->
    <div class="d-flex align-items-center gap-2 mb-3">
      <button class="btn btn-sm btn-outline-secondary" style="border-radius:8px;" @click="cambiarMes(-1)">
        <i class="bi bi-chevron-left"></i>
      </button>
      <span style="font-size:13px;font-weight:600;color:var(--clr-text);flex:1;text-align:center;">{{ labelMes }}</span>
      <button class="btn btn-sm btn-outline-secondary" style="border-radius:8px;" @click="cambiarMes(1)">
        <i class="bi bi-chevron-right"></i>
      </button>
    </div>

    <!-- Tarjetas cards horizontal scroll -->
    <div class="empty-state" v-if="tarjetas.length === 0">
      <i class="bi bi-credit-card"></i>
      No tenés tarjetas. Agregá una con el <strong>+</strong>
    </div>

    <div v-else class="mb-3" style="overflow-x:auto;display:flex;gap:12px;padding-bottom:4px;">
      <div
        v-for="t in tarjetas"
        :key="t.id"
        :class="['credit-card-visual', { selected: tarjetaSeleccionada?.id === t.id }]"
        :style="`background: linear-gradient(135deg, ${t.color}, ${darken(t.color)})`"
        @click="seleccionar(t)"
      >
        <div>
          <div style="font-size:11px;opacity:.7;font-weight:600;text-transform:uppercase;letter-spacing:.05em;">
            {{ t.tipo === 'debito' ? 'Débito' : 'Crédito' }} · {{ t.red }}
          </div>
          <div style="font-size:16px;font-weight:700;margin-top:2px;">{{ t.nombre }}</div>
        </div>
        <div class="d-flex justify-content-between align-items-end">
          <div>
            <div style="font-size:10px;opacity:.7;">{{ t.banco }}</div>
            <div style="font-size:15px;font-weight:700;">${{ gastosPorTarjeta[t.id]?.toLocaleString() || '0' }}</div>
          </div>
          <div v-if="t.tipo === 'credito' && t.limite" style="text-align:right;">
            <div style="font-size:10px;opacity:.7;">Límite</div>
            <div style="font-size:12px;font-weight:600;">${{ Number(t.limite).toLocaleString() }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Detalle tarjeta seleccionada -->
    <div v-if="tarjetaSeleccionada">
      <div class="d-flex justify-content-between align-items-center mb-2">
        <p class="section-label mb-0">
          Gastos · {{ tarjetaSeleccionada.nombre }}
        </p>
        <div class="d-flex gap-2">
          <button class="btn btn-sm btn-outline-secondary" style="font-size:12px;border-radius:8px;" @click="abrirFormTarjeta(tarjetaSeleccionada)">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-sm btn-outline-danger" style="font-size:12px;border-radius:8px;" @click="eliminarTarjeta(tarjetaSeleccionada.id)">
            <i class="bi bi-trash"></i>
          </button>
          <button class="btn btn-sm" style="background:var(--clr-primary);color:#fff;border-radius:8px;font-size:12px;"
            @click="abrirFormGasto()">
            <i class="bi bi-plus-lg me-1"></i>Gasto
          </button>
        </div>
      </div>

      <!-- Progress bar si tiene límite -->
      <div v-if="tarjetaSeleccionada.tipo === 'credito' && tarjetaSeleccionada.limite" class="mb-3">
        <div class="d-flex justify-content-between" style="font-size:12px;color:var(--clr-muted);margin-bottom:4px;">
          <span>Usado: ${{ (gastosPorTarjeta[tarjetaSeleccionada.id] || 0).toLocaleString() }}</span>
          <span>{{ porcentajeUsado(tarjetaSeleccionada) }}% del límite</span>
        </div>
        <div class="budget-bar">
          <div class="budget-bar-fill"
            :style="`width:${Math.min(porcentajeUsado(tarjetaSeleccionada), 100)}%;background:${porcentajeUsado(tarjetaSeleccionada) > 80 ? 'var(--clr-expense)' : 'var(--clr-primary)'}`">
          </div>
        </div>
      </div>

      <div class="empty-state" v-if="gastosSeleccionados.length === 0">
        <i class="bi bi-receipt"></i>
        Sin gastos este mes en {{ tarjetaSeleccionada.nombre }}.
      </div>

      <div v-for="g in gastosSeleccionados" :key="g.id" class="fin-item">
        <div style="flex:1;min-width:0;">
          <div class="fi-main">
            {{ g.descripcion }}
            <span v-if="g.cuotas > 1" style="font-size:11px;color:var(--clr-muted);font-weight:400;">
              ({{ g.cuota_nro }}/{{ g.cuotas }})
            </span>
          </div>
          <div class="fi-sub">
            <span class="cat-badge me-1" v-if="g.categoria">{{ g.categoria }}</span>
            <span v-if="g.cuotas > 1" class="badge bg-secondary me-1" style="font-size:10px;">
              cuota {{ g.cuota_nro }}/{{ g.cuotas }}
            </span>
            {{ g.fecha }}
          </div>
        </div>
        <div class="d-flex align-items-center gap-2">
          <div class="text-end">
            <div class="text-expense fw-bold" style="font-size:14px;">${{ Number(g.monto_ars || g.monto).toLocaleString() }}</div>
            <div v-if="g.moneda === 'USD'" style="font-size:11px;color:var(--clr-muted);">u$d{{ g.monto }}</div>
          </div>
          <button class="btn btn-icon btn-outline-danger" @click="eliminarGasto(g)">
            <i class="bi bi-trash" style="font-size:12px;"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL: Formulario Tarjeta -->
    <div class="overlay-bg" v-if="showFormTarjeta" @click.self="showFormTarjeta = false">
      <div class="bottom-sheet">
        <div class="sheet-handle"></div>
        <p class="fw-bold mb-3" style="font-size:16px;">{{ editTarjetaId ? 'Editar tarjeta' : 'Nueva tarjeta' }}</p>

        <div class="mb-3">
          <label class="form-label">Nombre de la tarjeta</label>
          <input type="text" class="form-control" v-model="formTarjeta.nombre" placeholder="Ej: Visa Galicia" />
        </div>
        <div class="mb-3">
          <label class="form-label">Banco</label>
          <input type="text" class="form-control" v-model="formTarjeta.banco" placeholder="Ej: Galicia" />
        </div>
        <div class="row g-2 mb-3">
          <div class="col-6">
            <label class="form-label">Tipo</label>
            <select class="form-select" v-model="formTarjeta.tipo">
              <option value="credito">Crédito</option>
              <option value="debito">Débito</option>
            </select>
          </div>
          <div class="col-6">
            <label class="form-label">Red</label>
            <select class="form-select" v-model="formTarjeta.red">
              <option>Visa</option>
              <option>Mastercard</option>
              <option>Amex</option>
              <option>Cabal</option>
              <option>Naranja</option>
            </select>
          </div>
        </div>
        <div class="mb-3" v-if="formTarjeta.tipo === 'credito'">
          <label class="form-label">Límite (opcional)</label>
          <input type="number" class="form-control" v-model.number="formTarjeta.limite" placeholder="Ej: 500000" inputmode="decimal" />
        </div>
        <div class="mb-3">
          <label class="form-label">Color</label>
          <div class="d-flex gap-2 flex-wrap">
            <div v-for="c in colores" :key="c"
              :style="`width:32px;height:32px;border-radius:8px;background:${c};cursor:pointer;border:3px solid ${formTarjeta.color === c ? '#fff' : 'transparent'};box-shadow:${formTarjeta.color === c ? '0 0 0 2px '+c : 'none'}`"
              @click="formTarjeta.color = c">
            </div>
          </div>
        </div>

        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary flex-fill" @click="showFormTarjeta = false">Cancelar</button>
          <button class="btn btn-primary flex-fill" @click="guardarTarjeta">
            {{ editTarjetaId ? 'Guardar' : 'Agregar' }}
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL: Formulario Gasto -->
    <div class="overlay-bg" v-if="showFormGasto" @click.self="showFormGasto = false">
      <div class="bottom-sheet">
        <div class="sheet-handle"></div>
        <p class="fw-bold mb-3" style="font-size:16px;">Nuevo gasto — {{ tarjetaSeleccionada?.nombre }}</p>

        <div class="mb-3">
          <label class="form-label">Moneda</label>
          <div class="moneda-toggle">
            <button :class="{ active: formGasto.moneda === 'ARS' }" @click="formGasto.moneda = 'ARS'">ARS $</button>
            <button :class="{ active: formGasto.moneda === 'USD' }" @click="formGasto.moneda = 'USD'">USD u$d</button>
          </div>
        </div>

        <div class="mb-3">
          <label class="form-label">Monto total ({{ formGasto.moneda }})</label>
          <input type="number" class="form-control" v-model.number="formGasto.monto"
            :placeholder="formGasto.moneda === 'USD' ? 'Ej: 50' : 'Ej: 15000'" inputmode="decimal" />
          <div v-if="formGasto.moneda === 'USD' && dolarVenta" class="mt-1" style="font-size:12px;color:var(--clr-muted);">
            ≈ ${{ (formGasto.monto * dolarVenta).toLocaleString() }} ARS
          </div>
        </div>

        <div class="mb-3">
          <label class="form-label">Descripción</label>
          <input type="text" class="form-control" v-model="formGasto.descripcion" placeholder="Ej: Netflix" />
        </div>

        <div class="row g-2 mb-3">
          <div class="col-6">
            <label class="form-label">Categoría</label>
            <select class="form-select" v-model="formGasto.categoria">
              <option value="">Sin categoría</option>
              <option v-for="c in categoriasGasto" :key="c" :value="c">{{ c }}</option>
            </select>
          </div>
          <div class="col-6">
            <label class="form-label">Cuotas</label>
            <input type="number" class="form-control" v-model.number="formGasto.cuotas" min="1" max="48" />
          </div>
        </div>

        <!-- Preview cuotas -->
        <div v-if="formGasto.cuotas > 1 && formGasto.monto > 0" class="cuota-preview mb-3">
          <i class="bi bi-info-circle me-1" style="color:var(--clr-primary);"></i>
          <span>
            {{ formGasto.cuotas }} cuotas de
            <strong>${{ montoPorCuotaPreview.toLocaleString() }}</strong>
            desde {{ labelMesFecha(formGasto.fecha) }}
          </span>
        </div>

        <div class="mb-3">
          <label class="form-label">Fecha de compra</label>
          <input type="date" class="form-control" v-model="formGasto.fecha" />
        </div>

        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary flex-fill" @click="showFormGasto = false">Cancelar</button>
          <button class="btn btn-primary flex-fill" @click="guardarGasto">Agregar</button>
        </div>
      </div>
    </div>

    <NavbarMobile />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import NavbarMobile from '@/components/NavbarMobile.vue'
import { insert, remove, select, selectByMonth, update } from '@/services/dataService'
import { getDolarBlue } from '@/services/dolarService'
import { useToast, mensajeAmigable } from '@/composables/useToast'

const toast = useToast()

interface Tarjeta { id: number; nombre: string; banco: string; tipo: string; red: string; limite: number; color: string }
interface GastoTarjeta {
  id: number; tarjeta_id: number; descripcion: string
  monto: number; monto_ars?: number; moneda: string
  cuotas: number; cuota_nro: number; fecha: string; categoria: string
}

const hoy = new Date()
const mesActual = `${hoy.getFullYear()}-${String(hoy.getMonth()+1).padStart(2,'0')}`
const mes = ref(mesActual)
const meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']
const labelMes = computed(() => { const [y,m] = mes.value.split('-'); return `${meses[+m-1]} ${y}` })

const tarjetas = ref<Tarjeta[]>([])
const gastosTarjeta = ref<GastoTarjeta[]>([])
const tarjetaSeleccionada = ref<Tarjeta | null>(null)
const dolarVenta = ref(0)

const gastosSeleccionados = computed(() =>
  gastosTarjeta.value.filter(g => g.tarjeta_id === tarjetaSeleccionada.value?.id)
)

const gastosPorTarjeta = computed(() => {
  const map: Record<number, number> = {}
  for (const g of gastosTarjeta.value) {
    map[g.tarjeta_id] = (map[g.tarjeta_id] || 0) + Number(g.monto_ars || g.monto)
  }
  return map
})

// Form tarjeta
const showFormTarjeta = ref(false)
const editTarjetaId = ref<number | null>(null)
const colores = ['#4f46e5','#7c3aed','#0284c7','#16a34a','#d97706','#dc2626','#0f172a','#db2777']
const formTarjeta = ref({ nombre: '', banco: '', tipo: 'credito', red: 'Visa', limite: 0, color: '#4f46e5' })

// Form gasto
const showFormGasto = ref(false)
const categoriasGasto = ['Supermercado','Comida','Ropa','Electrónica','Viajes','Servicios','Salud','Ocio','Otros']
const formGasto = ref({ monto: 0, moneda: 'ARS', descripcion: '', categoria: '', cuotas: 1, fecha: hoy.toISOString().slice(0,10) })

const montoPorCuotaPreview = computed(() => {
  if (!formGasto.value.cuotas || formGasto.value.cuotas < 1) return 0
  const total = formGasto.value.moneda === 'USD' && dolarVenta.value
    ? Math.round(formGasto.value.monto * dolarVenta.value)
    : formGasto.value.monto
  return Math.round(total / formGasto.value.cuotas)
})

onMounted(async () => {
  await cargar()
  try { const d = await getDolarBlue(); dolarVenta.value = d.venta } catch {}
})

async function cargar() {
  try {
    tarjetas.value = (await select('tarjetas')) ?? []
    gastosTarjeta.value = (await selectByMonth('gastos_tarjeta', 'fecha', mes.value)) ?? []
    if (tarjetaSeleccionada.value) {
      const found = tarjetas.value.find(t => t.id === tarjetaSeleccionada.value!.id)
      tarjetaSeleccionada.value = found || null
    }
  } catch (e) { console.error(e) }
}

watch(mes, cargar)

const cambiarMes = (d: number) => {
  const [y,m] = mes.value.split('-').map(Number)
  const nd = new Date(y, m - 1 + d, 1)
  mes.value = `${nd.getFullYear()}-${String(nd.getMonth()+1).padStart(2,'0')}`
}

const seleccionar = (t: Tarjeta) => {
  tarjetaSeleccionada.value = tarjetaSeleccionada.value?.id === t.id ? null : t
}

const porcentajeUsado = (t: Tarjeta) => {
  if (!t.limite) return 0
  return Math.round(((gastosPorTarjeta.value[t.id] || 0) / t.limite) * 100)
}

function abrirFormTarjeta(t?: Tarjeta) {
  if (t) {
    editTarjetaId.value = t.id
    formTarjeta.value = { nombre: t.nombre, banco: t.banco, tipo: t.tipo, red: t.red, limite: t.limite, color: t.color }
  } else {
    editTarjetaId.value = null
    formTarjeta.value = { nombre: '', banco: '', tipo: 'credito', red: 'Visa', limite: 0, color: '#4f46e5' }
  }
  showFormTarjeta.value = true
}

async function guardarTarjeta() {
  if (!formTarjeta.value.nombre.trim()) { toast.warning('Ingresá un nombre'); return }
  const payload = { ...formTarjeta.value }
  try {
    if (editTarjetaId.value) await update('tarjetas', editTarjetaId.value, payload)
    else await insert('tarjetas', payload)
    showFormTarjeta.value = false
    await cargar()
  } catch (e: any) { toast.error(mensajeAmigable(e)) }
}

async function eliminarTarjeta(id: number) {
  if (!confirm('¿Eliminar esta tarjeta y todos sus gastos?')) return
  try { await remove('tarjetas', id); tarjetaSeleccionada.value = null; await cargar() }
  catch (e: any) { toast.error(mensajeAmigable(e)) }
}

function abrirFormGasto() {
  formGasto.value = { monto: 0, moneda: 'ARS', descripcion: '', categoria: '', cuotas: 1, fecha: hoy.toISOString().slice(0,10) }
  showFormGasto.value = true
}

async function guardarGasto() {
  if (!formGasto.value.monto || formGasto.value.monto <= 0) { toast.warning('Monto inválido'); return }
  if (!formGasto.value.descripcion.trim()) { toast.warning('Ingresá una descripción'); return }

  const cuotas = Math.max(1, Math.floor(formGasto.value.cuotas || 1))
  const montoTotalArs = formGasto.value.moneda === 'USD' && dolarVenta.value
    ? Math.round(formGasto.value.monto * dolarVenta.value)
    : formGasto.value.monto

  // Monto por cuota (en cada moneda)
  const montoCuota    = formGasto.value.monto / cuotas
  const montoCuotaArs = Math.round(montoTotalArs / cuotas)

  try {
    for (let i = 0; i < cuotas; i++) {
      await insert('gastos_tarjeta', {
        tarjeta_id:  tarjetaSeleccionada.value!.id,
        monto:       montoCuota,
        monto_ars:   montoCuotaArs,
        moneda:      formGasto.value.moneda,
        descripcion: formGasto.value.descripcion,
        categoria:   formGasto.value.categoria,
        cuotas,
        cuota_nro:   i + 1,
        fecha:       addMeses(formGasto.value.fecha, i + 1),
      })
    }
    showFormGasto.value = false
    await cargar()
  } catch (e: any) { toast.error(mensajeAmigable(e)) }
}

async function eliminarGasto(g: GastoTarjeta) {
  const msg = g.cuotas > 1
    ? `¿Eliminar la cuota ${g.cuota_nro}/${g.cuotas} de "${g.descripcion}"?`
    : `¿Eliminar "${g.descripcion}"?`
  if (!confirm(msg)) return
  try { await remove('gastos_tarjeta', g.id); await cargar() }
  catch (e: any) { toast.error(mensajeAmigable(e)) }
}

// Suma la fecha de compra + n meses, preservando el día
function addMeses(fecha: string, n: number): string {
  const [y, m, d] = fecha.split('-').map(Number)
  const dt = new Date(y, m - 1 + n, d)
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
}

// La primer cuota cae en el mes siguiente a la compra
function labelMesFecha(fecha: string): string {
  const next = addMeses(fecha, 1)
  const [, m] = next.split('-')
  return meses[parseInt(m) - 1]
}

function darken(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  const r = Math.max(0, (n >> 16) - 40)
  const g = Math.max(0, ((n >> 8) & 0xff) - 40)
  const b = Math.max(0, (n & 0xff) - 40)
  return `#${r.toString(16).padStart(2,'0')}${g.toString(16).padStart(2,'0')}${b.toString(16).padStart(2,'0')}`
}
</script>

<style scoped>
.cuota-preview {
  background: rgba(79,70,229,.08);
  border: 1px solid rgba(79,70,229,.2);
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 13px;
  color: var(--clr-text);
}
</style>
