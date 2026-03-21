<template>
  <div class="page">

    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-3">
      <div>
        <h1 class="page-title"><i class="bi bi-currency-bitcoin me-2" style="color:#f7931a"></i>Cripto</h1>
        <p v-if="ultimaActualizacion" class="mb-0" style="font-size:11px;color:var(--clr-muted);">
          Actualizado {{ ultimaActualizacion }}
        </p>
      </div>
      <div class="d-flex gap-2">
        <button class="btn btn-sm btn-outline-secondary" style="border-radius:10px;" @click="cargar" :disabled="cargando">
          <i :class="cargando ? 'bi bi-arrow-repeat spin' : 'bi bi-arrow-clockwise'"></i>
        </button>
        <button class="btn btn-sm" style="background:var(--clr-primary);color:#fff;border-radius:10px;"
          @click="mostrarGestionar = true">
          <i class="bi bi-plus-lg me-1"></i>Gestionar
        </button>
      </div>
    </div>

    <!-- Totales en ARS si hay dolar -->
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

    <!-- Tarjetas de precios -->
    <div v-for="coin in precios" :key="coin.id" class="coin-card mb-2">
      <div class="d-flex align-items-center gap-3">
        <img :src="coin.image" :alt="coin.name" class="coin-logo" />
        <div style="flex:1;min-width:0;">
          <div class="coin-name">{{ coin.name }}</div>
          <div class="coin-symbol">{{ coin.symbol.toUpperCase() }}</div>
        </div>
        <div class="text-end">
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

      <!-- Min / Max 24h -->
      <div class="coin-range mt-2">
        <span style="color:var(--clr-expense)">↓ ${{ formatPrecio(coin.low_24h) }}</span>
        <div class="range-bar">
          <div class="range-fill" :style="{ left: rangePct(coin) + '%', width: '8px' }"></div>
        </div>
        <span style="color:var(--clr-income)">↑ ${{ formatPrecio(coin.high_24h) }}</span>
      </div>
    </div>

    <!-- Empty -->
    <div v-if="!cargando && !precios.length && !errorMsg" class="empty-state">
      <i class="bi bi-currency-bitcoin"></i>
      Agregá monedas con el botón "Gestionar".
    </div>

    <!-- Bottom sheet: gestionar monedas -->
    <div class="overlay-bg" v-if="mostrarGestionar" @click.self="cerrarGestionar">
      <div class="bottom-sheet" style="max-height:80vh;">
        <div class="sheet-handle"></div>
        <p class="fw-bold mb-3" style="font-size:16px;">Gestionar monedas</p>

        <!-- Búsqueda -->
        <div class="mb-3" style="position:relative;">
          <input
            type="text"
            class="form-control"
            v-model="busqueda"
            placeholder="Buscar (ej: solana, cardano...)"
            @input="buscar"
          />
          <i class="bi bi-search" style="position:absolute;right:12px;top:50%;transform:translateY(-50%);color:var(--clr-muted);pointer-events:none;"></i>
        </div>

        <!-- Resultados de búsqueda -->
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

        <!-- Monedas activas -->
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
import { ref, onMounted, onUnmounted } from 'vue'
import NavbarMobile from '@/components/NavbarMobile.vue'
import { getCoinPrices, searchCoins, type CoinPrice, type CoinSearchResult } from '@/services/cryptoService'
import { getDolarBlue } from '@/services/dolarService'

const STORAGE_KEY = 'cripto_monedas'
const DEFAULT_COINS = ['bitcoin', 'ethereum', 'tether', 'dogecoin', 'shiba-inu']

const precios          = ref<CoinPrice[]>([])
const cargando         = ref(false)
const errorMsg         = ref('')
const ultimaActualizacion = ref('')
const dolarVenta       = ref(0)
const mostrarGestionar = ref(false)
const busqueda         = ref('')
const resultadosBusqueda = ref<CoinSearchResult[]>([])
const buscando         = ref(false)

const monedas = ref<string[]>(
  JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') ?? DEFAULT_COINS
)

let autoRefresh: ReturnType<typeof setInterval> | null = null
let buscarTimeout: ReturnType<typeof setTimeout> | null = null

onMounted(async () => {
  await cargar()
  autoRefresh = setInterval(cargar, 120_000) // cada 2 min
  try { const d = await getDolarBlue(); dolarVenta.value = d.venta } catch {}
})

onUnmounted(() => {
  if (autoRefresh) clearInterval(autoRefresh)
})

async function cargar() {
  if (!monedas.value.length) { precios.value = []; return }
  cargando.value = true
  errorMsg.value = ''
  try {
    precios.value = await getCoinPrices(monedas.value)
    // ordenar según el array monedas (no por mkt cap)
    precios.value.sort((a, b) => monedas.value.indexOf(a.id) - monedas.value.indexOf(b.id))
    ultimaActualizacion.value = new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
  } catch (e: any) {
    errorMsg.value = 'No se pudieron cargar los precios. Intentá de nuevo.'
  } finally {
    cargando.value = false
  }
}

function buscar() {
  if (buscarTimeout) clearTimeout(buscarTimeout)
  if (!busqueda.value.trim()) { resultadosBusqueda.value = []; return }
  buscarTimeout = setTimeout(async () => {
    buscando.value = true
    try { resultadosBusqueda.value = await searchCoins(busqueda.value) }
    catch {}
    finally { buscando.value = false }
  }, 350)
}

function agregarMoneda(id: string) {
  if (!monedas.value.includes(id)) {
    monedas.value.push(id)
    guardarMonedas()
    cargar()
  }
}

function quitarMoneda(id: string) {
  monedas.value = monedas.value.filter(m => m !== id)
  precios.value  = precios.value.filter(p => p.id !== id)
  guardarMonedas()
}

function guardarMonedas() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(monedas.value))
}

function cerrarGestionar() {
  mostrarGestionar.value = false
  busqueda.value = ''
  resultadosBusqueda.value = []
}

function imagenDe(id: string) {
  return precios.value.find(p => p.id === id)?.image ?? ''
}

function nombreDe(id: string) {
  const found = precios.value.find(p => p.id === id)
  return found ? `${found.name} (${found.symbol.toUpperCase()})` : id
}

function formatPrecio(n: number) {
  if (n >= 1) return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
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
/* ── Coin card ── */
.coin-card {
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: var(--radius);
  padding: 14px 16px;
  box-shadow: var(--shadow);
  transition: background 0.3s;
}

.coin-logo {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  flex-shrink: 0;
}

.coin-name {
  font-size: 15px;
  font-weight: 700;
  color: var(--clr-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.coin-symbol {
  font-size: 11px;
  color: var(--clr-muted);
  font-weight: 600;
}

.coin-price {
  font-size: 16px;
  font-weight: 700;
  color: var(--clr-text);
}

.coin-ars {
  font-size: 11px;
  color: var(--clr-muted);
}

.coin-change {
  font-size: 13px;
  font-weight: 700;
  min-width: 62px;
  text-align: right;
  padding: 4px 8px;
  border-radius: 8px;
}
.coin-change.up   { color: var(--clr-income);  background: var(--clr-income-light);  }
.coin-change.down { color: var(--clr-expense); background: var(--clr-expense-light); }

/* ── Range bar ── */
.coin-range {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: var(--clr-muted);
}
.range-bar {
  flex: 1;
  height: 4px;
  background: var(--clr-border);
  border-radius: 2px;
  position: relative;
  overflow: visible;
}
.range-fill {
  position: absolute;
  top: -2px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--clr-primary);
  transform: translateX(-50%);
}

/* ── Spin animation ── */
.spin {
  display: inline-block;
  animation: spin 1s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
