<template>
  <div class="page">

    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-2">
      <div>
        <p class="mb-0" style="font-size:12px;color:var(--clr-muted);font-weight:600;text-transform:uppercase;letter-spacing:.05em">
          {{ authStore.activeSpace?.nombre ?? 'Mi tablero' }}
        </p>
        <h1 class="page-title" style="display:flex;align-items:center;gap:8px;">
          <img src="/LogoManguitos.svg" alt="Manguitos" style="width:28px;height:28px;" />Manguitos
        </h1>
      </div>
      <button class="btn btn-sm" style="background:var(--clr-surface);border:1px solid var(--clr-border);color:var(--clr-text);border-radius:10px;"
        @click="toggleDark">
        <i :class="darkMode ? 'bi bi-sun-fill' : 'bi bi-moon-fill'"></i>
      </button>
    </div>

    <!-- Selector de espacio (si tiene más de uno) -->
    <div v-if="authStore.spaces.length > 1" class="mb-3">
      <select class="form-select form-select-sm"
        style="border-radius:10px;font-size:13px;font-weight:600;"
        :value="authStore.activeSpaceId"
        @change="authStore.setActiveSpace(($event.target as HTMLSelectElement).value); cargarDatos()">
        <option v-for="s in authStore.spaces" :key="s.id" :value="s.id">
          {{ s.nombre }} ({{ s.role }})
        </option>
      </select>
    </div>

    <!-- Invitaciones pendientes -->
    <div v-for="inv in authStore.pendingInvitations" :key="inv.id" class="inv-banner mb-2">
      <div class="d-flex justify-content-between align-items-center">
        <div style="font-size:13px;color:var(--clr-savings);">
          <i class="bi bi-people me-1"></i>
          Te invitaron al espacio <strong>{{ inv.spaces?.nombre }}</strong>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-sm" style="background:var(--clr-savings);color:#fff;border-radius:8px;font-size:12px;"
            @click="authStore.acceptInvitation(inv.id, inv.space_id)">
            Aceptar
          </button>
          <button class="btn btn-sm btn-outline-secondary" style="border-radius:8px;font-size:12px;"
            @click="authStore.declineInvitation(inv.id)">
            Rechazar
          </button>
        </div>
      </div>
    </div>

    <!-- Mes anterior / siguiente -->
    <div class="d-flex align-items-center gap-2 mb-3">
      <button class="btn btn-sm btn-outline-secondary" style="border-radius:8px;" @click="cambiarMes(-1)">
        <i class="bi bi-chevron-left"></i>
      </button>
      <span style="font-size:14px;font-weight:600;color:var(--clr-text);flex:1;text-align:center;">
        {{ nombreMes }} {{ anio }}
      </span>
      <button class="btn btn-sm btn-outline-secondary" style="border-radius:8px;"
        @click="cambiarMes(1)">
        <i class="bi bi-chevron-right"></i>
      </button>
    </div>

    <!-- Dólar Blue (tappable) -->
    <div class="dolar-card mb-3" v-if="dolar" @click="showDolares = true" style="cursor:pointer;">
      <div class="d-flex justify-content-between align-items-center">
        <div>
          <p class="mb-0" style="font-size:11px;color:#94a3b8;font-weight:600;text-transform:uppercase;letter-spacing:.05em;">
            Dólar Blue <i class="bi bi-chevron-down" style="font-size:10px;opacity:.6;"></i>
          </p>
          <p class="mb-0" style="font-size:11px;color:#64748b;margin-top:2px;">
            {{ formatFechaDolar(dolar.fechaActualizacion) }}
          </p>
        </div>
        <div class="text-end">
          <span style="font-size:11px;color:#94a3b8;margin-right:12px;">
            Compra <strong style="color:#f1f5f9;">${{ dolar.compra.toLocaleString() }}</strong>
          </span>
          <span style="font-size:11px;color:#94a3b8;">
            Venta <strong style="color:#4ade80;">${{ dolar.venta.toLocaleString() }}</strong>
          </span>
        </div>
      </div>
    </div>
    <div class="dolar-card mb-3" v-else-if="cargandoDolar" style="opacity:.6;">
      <p class="mb-0" style="font-size:13px;color:#94a3b8;">Cargando cotización...</p>
    </div>

    <!-- Modal cotizaciones -->
    <div class="overlay-bg" v-if="showDolares" @click.self="showDolares = false">
      <div class="bottom-sheet">
        <div class="sheet-handle"></div>
        <p class="fw-bold mb-3" style="font-size:16px;color:var(--clr-text);">Cotizaciones del día</p>

        <div v-for="c in cotizacionesDetalle" :key="c.casa" class="dolar-row">
          <div class="d-flex align-items-center gap-2">
            <span class="dolar-dot" :style="`background:${c.color}`"></span>
            <div>
              <div style="font-size:14px;font-weight:700;color:var(--clr-text);">{{ c.label }}</div>
              <div style="font-size:11px;color:var(--clr-muted);">{{ formatFechaDolar(c.fecha) }}</div>
            </div>
          </div>
          <div class="text-end">
            <div style="font-size:13px;color:var(--clr-muted);">
              Compra <strong style="color:var(--clr-text);">${{ c.compra.toLocaleString() }}</strong>
            </div>
            <div style="font-size:13px;color:var(--clr-muted);">
              Venta <strong style="color:#4ade80;">${{ c.venta.toLocaleString() }}</strong>
            </div>
          </div>
        </div>

        <button class="btn btn-outline-secondary w-100 mt-3" style="border-radius:10px;" @click="showDolares = false">
          Cerrar
        </button>
      </div>
    </div>

    <!-- Balance grande -->
    <div class="balance-card mb-3"
      :style="`background: linear-gradient(135deg, ${balance >= 0 ? '#15803d,#16a34a' : '#b91c1c,#dc2626'})`">
      <p class="mb-1" style="font-size:12px;color:rgba(255,255,255,.7);font-weight:600;text-transform:uppercase;letter-spacing:.05em;">
        Balance del mes
      </p>
      <p class="mb-2" style="font-size:32px;font-weight:800;color:#fff;line-height:1;">
        {{ balance >= 0 ? '+' : '' }}${{ Math.abs(balance).toLocaleString() }}
      </p>
      <div class="d-flex gap-3">
        <div>
          <p class="mb-0" style="font-size:11px;color:rgba(255,255,255,.6);">Ingresos</p>
          <p class="mb-0" style="font-size:14px;font-weight:700;color:#fff;">+${{ totalIngresos.toLocaleString() }}</p>
        </div>
        <div>
          <p class="mb-0" style="font-size:11px;color:rgba(255,255,255,.6);">Gastos</p>
          <p class="mb-0" style="font-size:14px;font-weight:700;color:#fff;">-${{ totalGastos.toLocaleString() }}</p>
        </div>
      </div>
    </div>

    <!-- 4 cards resumen -->
    <div class="row g-2 mb-3">
      <div class="col-6">
        <div class="sum-card">
          <div class="sc-label"><i class="bi bi-wallet2 me-1"></i>Ingresos</div>
          <div class="sc-value text-income">${{ totalIngresos.toLocaleString() }}</div>
        </div>
      </div>
      <div class="col-6">
        <div class="sum-card">
          <div class="sc-label"><i class="bi bi-bag me-1"></i>Gastos diarios</div>
          <div class="sc-value text-expense">${{ totalGastosDiarios.toLocaleString() }}</div>
        </div>
      </div>
      <div class="col-6">
        <div class="sum-card">
          <div class="sc-label"><i class="bi bi-receipt me-1"></i>Gastos fijos</div>
          <div class="sc-value text-expense">${{ totalGastosFijos.toLocaleString() }}</div>
        </div>
      </div>
      <div class="col-6">
        <div class="sum-card">
          <div class="sc-label"><i class="bi bi-credit-card me-1"></i>Tarjetas</div>
          <div class="sc-value text-primary-app">${{ totalTarjetas.toLocaleString() }}</div>
        </div>
      </div>
      <div class="col-6">
        <div class="sum-card">
          <div class="sc-label"><i class="bi bi-piggy-bank me-1"></i>Ahorros</div>
          <div class="sc-value text-savings">${{ totalAhorros.toLocaleString() }}</div>
        </div>
      </div>
      <div class="col-6">
        <div class="sum-card">
          <div class="sc-label"><i class="bi bi-graph-up me-1"></i>Presupuesto</div>
          <div class="sc-value" :class="porcentajeGasto > 90 ? 'text-expense' : porcentajeGasto > 70 ? 'text-warning-app' : 'text-income'">
            {{ porcentajeGasto }}%
          </div>
        </div>
      </div>
      <div class="col-6">
        <div class="sum-card">
          <div class="sc-label"><i class="bi bi-graph-up-arrow me-1"></i>Inversiones</div>
          <div class="sc-value text-primary-app">${{ totalInversiones.toLocaleString() }}</div>
        </div>
      </div>
    </div>

    <!-- Estadísticas del mes -->
    <div class="card mb-3" v-if="totalGastos > 0">
      <div class="card-body">
        <p class="section-label mb-3"><i class="bi bi-bar-chart-line me-1"></i>Distribución de egresos</p>

        <!-- Barra apilada -->
        <div class="stacked-bar mb-3">
          <div class="sb-seg" style="background:var(--clr-expense)"
            :style="{ width: pctSeg(totalGastosDiarios) + '%' }" v-if="totalGastosDiarios"></div>
          <div class="sb-seg" style="background:var(--clr-warning)"
            :style="{ width: pctSeg(totalGastosFijos) + '%' }" v-if="totalGastosFijos"></div>
          <div class="sb-seg" style="background:var(--clr-primary)"
            :style="{ width: pctSeg(totalTarjetas) + '%' }" v-if="totalTarjetas"></div>
        </div>

        <!-- Detalle por ítem -->
        <div class="stat-row" v-if="totalGastosDiarios">
          <span class="stat-dot" style="background:var(--clr-expense)"></span>
          <span class="stat-label">Gastos diarios</span>
          <span class="stat-pct">{{ pctSeg(totalGastosDiarios) }}%</span>
          <span class="stat-val text-expense">${{ totalGastosDiarios.toLocaleString() }}</span>
        </div>
        <div class="stat-row" v-if="totalGastosFijos">
          <span class="stat-dot" style="background:var(--clr-warning)"></span>
          <span class="stat-label">Gastos fijos</span>
          <span class="stat-pct">{{ pctSeg(totalGastosFijos) }}%</span>
          <span class="stat-val" style="color:var(--clr-warning)">${{ totalGastosFijos.toLocaleString() }}</span>
        </div>
        <div class="stat-row" v-if="totalTarjetas">
          <span class="stat-dot" style="background:var(--clr-primary)"></span>
          <span class="stat-label">Tarjetas</span>
          <span class="stat-pct">{{ pctSeg(totalTarjetas) }}%</span>
          <span class="stat-val text-primary-app">${{ totalTarjetas.toLocaleString() }}</span>
        </div>

        <!-- Divisor -->
        <div style="border-top:1px solid var(--clr-border);margin:10px 0;"></div>

        <!-- Total gastos y balance -->
        <div class="stat-row">
          <span class="stat-dot" style="background:var(--clr-muted)"></span>
          <span class="stat-label" style="font-weight:700;color:var(--clr-text)">Total egresos</span>
          <span class="stat-pct"></span>
          <span class="stat-val fw-bold text-expense">${{ totalGastos.toLocaleString() }}</span>
        </div>
        <div class="stat-row" v-if="totalIngresos">
          <span class="stat-dot" style="background:var(--clr-income)"></span>
          <span class="stat-label" style="font-weight:700;color:var(--clr-text)">
            {{ balance >= 0 ? 'Disponible' : 'Déficit' }}
          </span>
          <span class="stat-pct" style="font-size:11px;" :class="balance >= 0 ? 'text-income' : 'text-expense'">
            {{ balance >= 0 ? pctBalance + '%' : '' }}
          </span>
          <span class="stat-val fw-bold" :class="balance >= 0 ? 'text-income' : 'text-expense'">
            {{ balance >= 0 ? '+' : '-' }}${{ Math.abs(balance).toLocaleString() }}
          </span>
        </div>
      </div>
    </div>

    <!-- Últimos gastos diarios -->
    <div v-if="ultimosGastos.length > 0">
      <p class="section-label"><i class="bi bi-clock-history me-1"></i>Últimos gastos</p>
      <div class="fin-item" v-for="g in ultimosGastos" :key="g.id">
        <div>
          <div class="fi-main">{{ g.comercio || g.categoria }}</div>
          <div class="fi-sub">{{ g.categoria }} · {{ g.fecha }}</div>
        </div>
        <span class="text-expense fw-bold">${{ Number(g.monto).toLocaleString() }}</span>
      </div>
    </div>

    <NavbarMobile />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onActivated } from 'vue'
import NavbarMobile from '@/components/NavbarMobile.vue'
import { selectByMonth, select, selectGastosFijosParaMes } from '@/services/dataService'
import { getDolarBlue, getDolarOficial, getDolarCripto, type Cotizacion } from '@/services/dolarService'
import { useAuthStore } from '@/store/authStore'

const authStore = useAuthStore()

const hoy = new Date()
const mesActual = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`
const mesSeleccionado = ref(mesActual)

const meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']

const nombreMes = computed(() => {
  const [, m] = mesSeleccionado.value.split('-')
  return meses[parseInt(m) - 1]
})
const anio = computed(() => mesSeleccionado.value.split('-')[0])

const darkMode = ref(false)
const dolar         = ref<Cotizacion | null>(null)
const dolarOficial  = ref<Cotizacion | null>(null)
const dolarCripto   = ref<Cotizacion | null>(null)
const cargandoDolar = ref(true)
const showDolares   = ref(false)

const totalIngresos     = ref(0)
const totalGastosDiarios = ref(0)
const totalGastosFijos  = ref(0)
const totalTarjetas     = ref(0)
const totalAhorros      = ref(0)
const totalInversiones  = ref(0)
const totalGastos       = computed(() => totalGastosDiarios.value + totalGastosFijos.value + totalTarjetas.value)
const balance           = computed(() => totalIngresos.value - totalGastos.value)

const totalPresupuesto  = ref(0)
const porcentajeGasto   = computed(() => {
  if (!totalPresupuesto.value) return 0
  return Math.round((totalGastos.value / totalPresupuesto.value) * 100)
})

const ultimosGastos = ref<any[]>([])
let ultimaCarga = 0

onMounted(async () => {
  const saved = localStorage.getItem('theme')
  darkMode.value = saved === 'dark'
  document.documentElement.setAttribute('data-theme', saved || 'light')

  await cargarDatos()
  cargarDolar()
})

// Siempre recargar al volver al inicio para reflejar cambios de otras secciones
onActivated(() => {
  cargarDatos()
})

const toggleDark = () => {
  darkMode.value = !darkMode.value
  const t = darkMode.value ? 'dark' : 'light'
  document.documentElement.setAttribute('data-theme', t)
  localStorage.setItem('theme', t)
}

const cambiarMes = (dir: number) => {
  const [y, m] = mesSeleccionado.value.split('-').map(Number)
  const d = new Date(y, m - 1 + dir, 1)
  mesSeleccionado.value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  cargarDatos()
}

async function cargarDatos() {
  const mes = mesSeleccionado.value

  // Cada query es independiente: si una falla no rompe las demás
  const [ingresos, gDiarios, gFijos, gTarjeta, ahorros, presupuestos, inversiones] = await Promise.all([
    safe(() => selectByMonth('ingresos',       'fecha', mes)),
    safe(() => selectByMonth('gastos_diarios', 'fecha', mes)),
    safe(() => selectGastosFijosParaMes(mes)),
    safe(() => selectByMonth('gastos_tarjeta', 'fecha', mes)),
    safe(() => select('ahorros')),
    safe(() => select('presupuestos')),
    safe(() => select('inversiones')),
  ])

  totalIngresos.value      = sum(ingresos)
  totalGastosDiarios.value = sum(gDiarios)
  totalGastosFijos.value   = sum(gFijos)
  // monto_ars || monto para cubrir registros ARS sin monto_ars
  totalTarjetas.value      = (gTarjeta ?? []).reduce((a: number, r: any) => a + Number(r.monto_ars || r.monto || 0), 0)
  totalAhorros.value       = sum(ahorros)
  totalPresupuesto.value   = sum(presupuestos)
  totalInversiones.value   = (inversiones ?? []).reduce((s: number, i: any) => s + Number(i.monto_actual ?? i.monto_invertido), 0)
  ultimosGastos.value      = (gDiarios ?? []).slice(0, 4)
  ultimaCarga              = Date.now()
}

async function safe<T>(fn: () => Promise<T | null>): Promise<T | null> {
  try { return await fn() } catch (e) { console.error(e); return null }
}

async function cargarDolar() {
  try {
    const [blue, oficial, cripto] = await Promise.allSettled([
      getDolarBlue(), getDolarOficial(), getDolarCripto(),
    ])
    dolar.value        = blue.status    === 'fulfilled' ? blue.value    : null
    dolarOficial.value = oficial.status === 'fulfilled' ? oficial.value : null
    dolarCripto.value  = cripto.status  === 'fulfilled' ? cripto.value  : null
  } finally {
    cargandoDolar.value = false
  }
}

function sum(arr: any[] | null, campo = 'monto') {
  return (arr ?? []).reduce((a, r) => a + (Number(r[campo]) || 0), 0)
}

function formatFechaDolar(f: string) {
  return new Date(f).toLocaleString('es-AR', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' })
}

const cotizacionesDetalle = computed(() => {
  const items = []
  if (dolar.value)        items.push({ ...dolar.value,        label: 'Dólar Blue',    color: '#4ade80', fecha: dolar.value.fechaActualizacion })
  if (dolarOficial.value) items.push({ ...dolarOficial.value, label: 'Dólar Oficial', color: '#60a5fa', fecha: dolarOficial.value.fechaActualizacion })
  if (dolarCripto.value)  items.push({ ...dolarCripto.value,  label: 'Dólar Cripto',  color: '#f59e0b', fecha: dolarCripto.value.fechaActualizacion })
  return items
})

function pctSeg(valor: number) {
  if (!totalGastos.value) return 0
  return Math.round((valor / totalGastos.value) * 100)
}

const pctBalance = computed(() => {
  if (!totalIngresos.value) return 0
  return Math.round((balance.value / totalIngresos.value) * 100)
})
</script>

<style scoped>
.text-warning-app { color: var(--clr-warning) !important; }

.dolar-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid var(--clr-border);
}
.dolar-row:last-of-type { border-bottom: none; }
.dolar-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

/* ── Estadísticas ── */
.stacked-bar {
  display: flex;
  height: 10px;
  border-radius: 6px;
  overflow: hidden;
  background: var(--clr-border);
  gap: 2px;
}
.sb-seg {
  border-radius: 4px;
  transition: width 0.5s ease;
  min-width: 4px;
}

.stat-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 0;
  border-bottom: 1px solid var(--clr-border);
}
.stat-row:last-child { border-bottom: none; }

.stat-dot {
  width: 10px;
  height: 10px;
  border-radius: 3px;
  flex-shrink: 0;
}
.stat-label {
  flex: 1;
  font-size: 13px;
  color: var(--clr-muted);
}
.stat-pct {
  font-size: 12px;
  color: var(--clr-muted);
  min-width: 36px;
  text-align: right;
}
.stat-val {
  font-size: 14px;
  font-weight: 700;
  min-width: 90px;
  text-align: right;
}
</style>
