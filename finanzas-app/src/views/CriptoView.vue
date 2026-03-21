<template>
  <div class="page">

    <!-- Header -->
    <div class="d-flex align-items-center justify-content-between mb-3">
      <div>
        <h1 class="page-title"><i class="bi bi-currency-bitcoin me-2" style="color:#f7931a"></i>Cripto</h1>
        <p v-if="ultimaActualizacion" class="mb-0" style="font-size:11px;color:var(--clr-muted);">
          Actualizado {{ ultimaActualizacion }}
        </p>
      </div>
      <button class="btn btn-sm btn-outline-secondary" style="border-radius:10px;" @click="cargar" :disabled="cargando">
        <i :class="cargando ? 'bi bi-arrow-repeat spin' : 'bi bi-arrow-clockwise'"></i>
      </button>
    </div>

    <!-- FAB -->
    <button class="fab-add" style="background:#f7931a;" @click="mostrarGestionar = true">
      <i class="bi bi-plus-lg"></i>
    </button>

    <!-- Dólar blue -->
    <div v-if="dolarVenta && precios.length" class="sum-card mb-3" style="border-left:4px solid #f7931a">
      <div class="sc-label"><i class="bi bi-currency-dollar me-1"></i>Dólar blue venta</div>
      <div class="sc-value" style="color:#f7931a">${{ dolarVenta.toLocaleString() }}</div>
    </div>

    <!-- Loading -->
    <div v-if="cargando && !precios.length" class="empty-state">
      <i class="bi bi-arrow-repeat spin" style="opacity:.5"></i>
      Cargando precios...
    </div>

    <!-- Error -->
    <div v-if="errorMsg" style="background:var(--clr-expense-light);border:1px solid var(--clr-expense);border-radius:10px;padding:12px 14px;font-size:13px;color:var(--clr-expense);margin-bottom:12px;">
      <i class="bi bi-exclamation-circle me-1"></i>{{ errorMsg }}
    </div>

    <!-- Tarjetas -->
    <div
      v-for="coin in precios" :key="coin.id"
      class="coin-card mb-2"
      :class="{ expanded: expandedId === coin.id }"
      @click="toggleExpand(coin.id)"
    >
      <!-- Fila principal -->
      <div class="d-flex align-items-center gap-3">
        <img :src="coin.image" :alt="coin.name" class="coin-logo" />
        <div style="flex:1;min-width:0;">
          <div class="coin-name">{{ coin.name }}</div>
          <div class="coin-symbol">{{ coin.symbol.toUpperCase() }}</div>
        </div>
        <div class="text-end me-1">
          <div class="coin-price">${{ formatPrecio(coin.current_price) }}</div>
          <div v-if="dolarVenta" class="coin-ars">
            ${{ Math.round(coin.current_price * dolarVenta).toLocaleString() }} ARS
          </div>
        </div>
        <div class="coin-change" :class="coin.price_change_percentage_24h >= 0 ? 'up' : 'down'">
          <i :class="coin.price_change_percentage_24h >= 0 ? 'bi bi-caret-up-fill' : 'bi bi-caret-down-fill'"></i>
          {{ Math.abs(coin.price_change_percentage_24h).toFixed(2) }}%
        </div>
      </div>

      <!-- Min/Max bar -->
      <div class="coin-range mt-2">
        <span style="color:var(--clr-expense)">↓ ${{ formatPrecio(coin.low_24h) }}</span>
        <div class="range-bar">
          <div class="range-fill" :style="{ left: rangePct(coin) + '%' }"></div>
        </div>
        <span style="color:var(--clr-income)">↑ ${{ formatPrecio(coin.high_24h) }}</span>
      </div>

      <!-- Gráfico expandido -->
      <Transition name="chart-expand">
        <div v-if="expandedId === coin.id" class="chart-area" @click.stop>

          <!-- Cargando gráfico -->
          <div v-if="loadingChart === coin.id" class="chart-loading">
            <i class="bi bi-arrow-repeat spin"></i> Cargando gráfico...
          </div>

          <!-- SVG gráfico -->
          <div v-else-if="chartData[coin.id]" class="chart-wrap">
            <svg
              :viewBox="`0 0 300 80`"
              preserveAspectRatio="none"
              class="chart-svg"
            >
              <defs>
                <linearGradient :id="`grad-${coin.id}`" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" :stop-color="coin.price_change_percentage_24h >= 0 ? '#16a34a' : '#dc2626'" stop-opacity="0.25"/>
                  <stop offset="100%" :stop-color="coin.price_change_percentage_24h >= 0 ? '#16a34a' : '#dc2626'" stop-opacity="0"/>
                </linearGradient>
              </defs>
              <!-- Área rellena -->
              <path
                :d="buildAreaPath(chartData[coin.id])"
                :fill="`url(#grad-${coin.id})`"
              />
              <!-- Línea -->
              <polyline
                :points="buildPoints(chartData[coin.id])"
                fill="none"
                :stroke="coin.price_change_percentage_24h >= 0 ? '#16a34a' : '#dc2626'"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            <!-- Etiquetas de hora -->
            <div class="chart-hours">
              <span>00h</span>
              <span>06h</span>
              <span>12h</span>
              <span>18h</span>
              <span>24h</span>
            </div>
            <!-- Precios min/max del gráfico -->
            <div class="chart-labels">
              <span :style="{ color: coin.price_change_percentage_24h >= 0 ? 'var(--clr-income)' : 'var(--clr-expense)' }">
                ↑ ${{ formatPrecio(chartMax(chartData[coin.id])) }}
              </span>
              <span style="color:var(--clr-muted);font-size:10px;">últimas 24h</span>
              <span :style="{ color: coin.price_change_percentage_24h >= 0 ? 'var(--clr-income)' : 'var(--clr-expense)' }">
                ↓ ${{ formatPrecio(chartMin(chartData[coin.id])) }}
              </span>
            </div>
          </div>
        </div>
      </Transition>

      <!-- Chevron indicador -->
      <div class="coin-chevron">
        <i :class="expandedId === coin.id ? 'bi bi-chevron-up' : 'bi bi-chevron-down'"></i>
      </div>
    </div>

    <!-- Empty -->
    <div v-if="!cargando && !precios.length && !errorMsg" class="empty-state">
      <i class="bi bi-currency-bitcoin"></i>
      Agregá monedas con el botón <strong>+</strong>
    </div>

    <!-- Bottom sheet: gestionar -->
    <div class="overlay-bg" v-if="mostrarGestionar" @click.self="cerrarGestionar">
      <div class="bottom-sheet" style="max-height:80vh;">
        <div class="sheet-handle"></div>
        <p class="fw-bold mb-3" style="font-size:16px;">Gestionar monedas</p>

        <div class="mb-3" style="position:relative;">
          <input type="text" class="form-control" v-model="busqueda"
            placeholder="Buscar (ej: solana, cardano...)" @input="buscar" />
          <i class="bi bi-search" style="position:absolute;right:12px;top:50%;transform:translateY(-50%);color:var(--clr-muted);pointer-events:none;"></i>
        </div>

        <div v-if="resultadosBusqueda.length" class="mb-3">
          <p class="section-label">Resultados</p>
          <div v-for="r in resultadosBusqueda" :key="r.id"
            class="d-flex align-items-center justify-content-between py-2"
            style="border-bottom:1px solid var(--clr-border);">
            <div class="d-flex align-items-center gap-2">
              <img :src="r.thumb" :alt="r.name" style="width:24px;height:24px;border-radius:50%;" />
              <div>
                <div style="font-size:14px;font-weight:600;color:var(--clr-text)">{{ r.name }}</div>
                <div style="font-size:11px;color:var(--clr-muted)">{{ r.symbol.toUpperCase() }}</div>
              </div>
            </div>
            <button v-if="!monedas.includes(r.id)"
              class="btn btn-sm btn-primary" style="border-radius:8px;font-size:12px;"
              @click="agregarMoneda(r.id)">
              <i class="bi bi-plus-lg"></i> Agregar
            </button>
            <span v-else style="font-size:12px;color:var(--clr-income);font-weight:600;">
              <i class="bi bi-check-circle-fill"></i> Agregada
            </span>
          </div>
        </div>

        <p class="section-label">Mis monedas</p>
        <div v-for="id in monedas" :key="id"
          class="d-flex align-items-center justify-content-between py-2"
          style="border-bottom:1px solid var(--clr-border);">
          <div class="d-flex align-items-center gap-2">
            <img v-if="imagenDe(id)" :src="imagenDe(id)" style="width:24px;height:24px;border-radius:50%;" />
            <i v-else class="bi bi-currency-bitcoin" style="font-size:20px;color:#f7931a;"></i>
            <span style="font-size:14px;font-weight:600;color:var(--clr-text);">{{ nombreDe(id) }}</span>
          </div>
          <button class="btn btn-sm btn-outline-danger" style="border-radius:8px;font-size:12px;"
            @click="quitarMoneda(id)">
            <i class="bi bi-trash"></i>
          </button>
        </div>

        <button class="btn btn-primary w-100 mt-3" style="border-radius:10px;" @click="cerrarGestionar">
          Listo
        </button>
      </div>
    </div>

    <NavbarMobile />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, onActivated, onDeactivated } from 'vue'
import NavbarMobile from '@/components/NavbarMobile.vue'
import { getCoinPrices, getChart24h, searchCoins, type CoinPrice, type CoinSearchResult } from '@/services/cryptoService'
import { getDolarBlue } from '@/services/dolarService'

const STORAGE_KEY  = 'cripto_monedas'
const DEFAULT_COINS = ['bitcoin', 'ethereum', 'tether', 'dogecoin', 'shiba-inu']

const precios             = ref<CoinPrice[]>([])
const cargando            = ref(false)
const errorMsg            = ref('')
const ultimaActualizacion = ref('')
const dolarVenta          = ref(0)
const mostrarGestionar    = ref(false)
const busqueda            = ref('')
const resultadosBusqueda  = ref<CoinSearchResult[]>([])

// Expansión y gráficos
const expandedId  = ref<string | null>(null)
const loadingChart = ref<string | null>(null)
const chartData   = ref<Record<string, [number, number][]>>({})

const monedas = ref<string[]>(
  JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') ?? DEFAULT_COINS
)

let autoRefresh: ReturnType<typeof setInterval> | null = null
let buscarTimeout: ReturnType<typeof setTimeout> | null = null

onMounted(async () => {
  await cargar()
  try { const d = await getDolarBlue(); dolarVenta.value = d.venta } catch {}
})

// El intervalo solo corre cuando la sección está visible
onActivated(() => {
  autoRefresh = setInterval(cargar, 120_000)
})

onDeactivated(() => {
  if (autoRefresh) { clearInterval(autoRefresh); autoRefresh = null }
})

onUnmounted(() => { if (autoRefresh) { clearInterval(autoRefresh); autoRefresh = null } })

async function cargar() {
  if (!monedas.value.length) { precios.value = []; return }
  cargando.value = true
  errorMsg.value = ''
  try {
    precios.value = await getCoinPrices(monedas.value)
    precios.value.sort((a, b) => monedas.value.indexOf(a.id) - monedas.value.indexOf(b.id))
    ultimaActualizacion.value = new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
  } catch {
    errorMsg.value = 'No se pudieron cargar los precios. Intentá de nuevo.'
  } finally {
    cargando.value = false
  }
}

async function toggleExpand(id: string) {
  if (expandedId.value === id) { expandedId.value = null; return }
  expandedId.value = id
  if (!chartData.value[id]) {
    loadingChart.value = id
    try { chartData.value[id] = await getChart24h(id) }
    catch { chartData.value[id] = [] }
    finally { loadingChart.value = null }
  }
}

// ── SVG helpers ──────────────────────────────────────────────────────────────
const W = 300, H = 80

function normalize(prices: [number, number][]) {
  const vals = prices.map(p => p[1])
  const min = Math.min(...vals)
  const max = Math.max(...vals)
  const range = max - min || 1
  return prices.map((p, i) => ({
    x: (i / (prices.length - 1)) * W,
    y: H - ((p[1] - min) / range) * (H - 6) - 3,
  }))
}

function buildPoints(prices: [number, number][]) {
  if (prices.length < 2) return ''
  return normalize(prices).map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
}

function buildAreaPath(prices: [number, number][]) {
  if (prices.length < 2) return ''
  const pts = normalize(prices)
  const line = pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ')
  return `M ${line} L ${W},${H} L 0,${H} Z`
}

function chartMin(prices: [number, number][]) {
  return Math.min(...prices.map(p => p[1]))
}
function chartMax(prices: [number, number][]) {
  return Math.max(...prices.map(p => p[1]))
}

// ── Búsqueda ─────────────────────────────────────────────────────────────────
function buscar() {
  if (buscarTimeout) clearTimeout(buscarTimeout)
  if (!busqueda.value.trim()) { resultadosBusqueda.value = []; return }
  buscarTimeout = setTimeout(async () => {
    try { resultadosBusqueda.value = await searchCoins(busqueda.value) } catch {}
  }, 350)
}

function agregarMoneda(id: string) {
  if (!monedas.value.includes(id)) { monedas.value.push(id); guardarMonedas(); cargar() }
}
function quitarMoneda(id: string) {
  monedas.value = monedas.value.filter(m => m !== id)
  precios.value  = precios.value.filter(p => p.id !== id)
  guardarMonedas()
}
function guardarMonedas() { localStorage.setItem(STORAGE_KEY, JSON.stringify(monedas.value)) }

function cerrarGestionar() {
  mostrarGestionar.value = false
  busqueda.value = ''
  resultadosBusqueda.value = []
}

function imagenDe(id: string) { return precios.value.find(p => p.id === id)?.image ?? '' }
function nombreDe(id: string) {
  const f = precios.value.find(p => p.id === id)
  return f ? `${f.name} (${f.symbol.toUpperCase()})` : id
}

function formatPrecio(n: number) {
  if (n >= 1)    return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  if (n >= 0.01) return n.toFixed(4)
  return n.toFixed(8)
}

function rangePct(coin: CoinPrice) {
  const range = coin.high_24h - coin.low_24h
  if (!range) return 50
  return Math.round(((coin.current_price - coin.low_24h) / range) * 100)
}
</script>

<style scoped>
.coin-card {
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: var(--radius);
  padding: 14px 16px;
  box-shadow: var(--shadow);
  transition: background 0.3s, border-color 0.2s;
  cursor: pointer;
  user-select: none;
}
.coin-card.expanded {
  border-color: var(--clr-primary);
}

.coin-logo   { width: 40px; height: 40px; border-radius: 50%; flex-shrink: 0; }
.coin-name   { font-size: 15px; font-weight: 700; color: var(--clr-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.coin-symbol { font-size: 11px; color: var(--clr-muted); font-weight: 600; }
.coin-price  { font-size: 16px; font-weight: 700; color: var(--clr-text); }
.coin-ars    { font-size: 11px; color: var(--clr-muted); }

.coin-change {
  font-size: 13px; font-weight: 700;
  min-width: 62px; text-align: right;
  padding: 4px 8px; border-radius: 8px;
}
.coin-change.up   { color: var(--clr-income);  background: var(--clr-income-light);  }
.coin-change.down { color: var(--clr-expense); background: var(--clr-expense-light); }

.coin-range {
  display: flex; align-items: center; gap: 8px;
  font-size: 11px; color: var(--clr-muted);
}
.range-bar {
  flex: 1; height: 4px; background: var(--clr-border);
  border-radius: 2px; position: relative; overflow: visible;
}
.range-fill {
  position: absolute; top: -2px;
  width: 8px; height: 8px; border-radius: 50%;
  background: var(--clr-primary); transform: translateX(-50%);
}

.coin-chevron {
  text-align: center; margin-top: 6px;
  font-size: 11px; color: var(--clr-muted);
}

/* ── Gráfico ── */
.chart-area {
  margin-top: 14px;
  border-top: 1px solid var(--clr-border);
  padding-top: 12px;
}

.chart-loading {
  text-align: center;
  font-size: 13px;
  color: var(--clr-muted);
  padding: 20px 0;
}

.chart-wrap { }

.chart-svg {
  width: 100%;
  height: 80px;
  display: block;
}

.chart-hours {
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  color: var(--clr-muted);
  margin-top: 4px;
}

.chart-labels {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  font-weight: 600;
  margin-top: 6px;
}

/* ── Transición expand ── */
.chart-expand-enter-active,
.chart-expand-leave-active {
  transition: opacity 0.25s ease, max-height 0.3s ease;
  overflow: hidden;
  max-height: 200px;
}
.chart-expand-enter-from,
.chart-expand-leave-to {
  opacity: 0;
  max-height: 0;
}

/* ── Spin ── */
.spin { display: inline-block; animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
