<template>
  <div class="page">

    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h1 class="page-title"><i class="bi bi-pie-chart me-2" style="color:var(--clr-savings)"></i>Presupuesto</h1>
      <button class="btn btn-sm" style="background:var(--clr-savings);color:#fff;border-radius:10px;"
        @click="abrirForm()">
        <i class="bi bi-plus-lg"></i>
      </button>
    </div>

    <!-- Mes actual -->
    <div class="d-flex align-items-center gap-2 mb-3">
      <button class="btn btn-sm btn-outline-secondary" style="border-radius:8px;" @click="cambiarMes(-1)">
        <i class="bi bi-chevron-left"></i>
      </button>
      <span style="font-size:13px;font-weight:600;color:var(--clr-text);flex:1;text-align:center;">{{ labelMes }}</span>
      <button class="btn btn-sm btn-outline-secondary" style="border-radius:8px;"
        @click="cambiarMes(1)" :disabled="mes >= mesActual">
        <i class="bi bi-chevron-right"></i>
      </button>
    </div>

    <!-- Resumen global -->
    <div class="card mb-3">
      <div class="card-body">
        <div class="d-flex justify-content-between mb-2">
          <div>
            <div style="font-size:12px;color:var(--clr-muted);font-weight:600;">Gastado</div>
            <div class="text-expense fw-bold" style="font-size:18px;">${{ totalGastado.toLocaleString() }}</div>
          </div>
          <div class="text-end">
            <div style="font-size:12px;color:var(--clr-muted);font-weight:600;">Presupuestado</div>
            <div style="font-size:18px;font-weight:700;color:var(--clr-text)">${{ totalPresupuestado.toLocaleString() }}</div>
          </div>
        </div>
        <div class="budget-bar">
          <div class="budget-bar-fill"
            :style="`width:${Math.min(porcentajeTotal, 100)}%;background:${porcentajeTotal > 90 ? 'var(--clr-expense)' : porcentajeTotal > 70 ? 'var(--clr-warning)' : 'var(--clr-income)'}`">
          </div>
        </div>
        <div style="font-size:12px;color:var(--clr-muted);margin-top:6px;text-align:right;">
          {{ porcentajeTotal }}% utilizado
        </div>
      </div>
    </div>

    <!-- Lista por categoría -->
    <p class="section-label">Por categoría</p>

    <div class="empty-state" v-if="presupuestos.length === 0">
      <i class="bi bi-pie-chart"></i>
      No hay presupuestos. Agregá uno con el <strong>+</strong>
    </div>

    <div v-for="p in presupuestos" :key="p.id" class="card mb-2">
      <div class="card-body" style="padding:12px 14px!important;">
        <div class="d-flex justify-content-between align-items-start mb-2">
          <div>
            <span class="fi-main">{{ p.categoria }}</span>
            <div class="fi-sub">
              ${{ gastoPorCategoria[p.categoria]?.toLocaleString() || '0' }} de ${{ Number(p.monto).toLocaleString() }}
            </div>
          </div>
          <div class="d-flex gap-1 align-items-center">
            <span :class="pctClass(p)" style="font-size:13px;font-weight:700;">
              {{ pct(p) }}%
            </span>
            <button class="btn btn-icon btn-outline-secondary ms-1" @click="abrirForm(p)">
              <i class="bi bi-pencil" style="font-size:11px;"></i>
            </button>
            <button class="btn btn-icon btn-outline-danger" @click="eliminar(p.id)">
              <i class="bi bi-trash" style="font-size:11px;"></i>
            </button>
          </div>
        </div>
        <div class="budget-bar">
          <div class="budget-bar-fill"
            :style="`width:${Math.min(pct(p), 100)}%;background:${pct(p) > 90 ? 'var(--clr-expense)' : pct(p) > 70 ? 'var(--clr-warning)' : 'var(--clr-savings)'}`">
          </div>
        </div>
      </div>
    </div>

    <!-- Modal formulario -->
    <div class="overlay-bg" v-if="showForm" @click.self="showForm = false">
      <div class="bottom-sheet">
        <div class="sheet-handle"></div>
        <p class="fw-bold mb-3" style="font-size:16px;">{{ editId ? 'Editar presupuesto' : 'Nuevo presupuesto' }}</p>

        <div class="mb-3">
          <label class="form-label">Categoría</label>
          <select class="form-select" v-model="form.categoria">
            <option disabled value="">Seleccionar</option>
            <option v-for="c in categorias" :key="c" :value="c">{{ c }}</option>
            <option value="__nueva__">+ Nueva categoría</option>
          </select>
        </div>
        <div class="mb-3" v-if="form.categoria === '__nueva__'">
          <label class="form-label">Nueva categoría</label>
          <input type="text" class="form-control" v-model="catPersonalizada" placeholder="Ej: Entretenimiento" />
        </div>
        <div class="mb-3">
          <label class="form-label">Monto mensual</label>
          <input type="number" class="form-control" v-model.number="form.monto" placeholder="Ej: 30000" inputmode="decimal" />
        </div>

        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary flex-fill" @click="showForm = false">Cancelar</button>
          <button class="btn btn-primary flex-fill" @click="guardar">
            {{ editId ? 'Guardar' : 'Agregar' }}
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
import { insert, update, remove, select, selectByMonth } from '@/services/dataService'
import { useToast, mensajeAmigable } from '@/composables/useToast'

const toast = useToast()

interface Presupuesto { id: number; categoria: string; monto: number }

const hoy = new Date()
const mesActual = `${hoy.getFullYear()}-${String(hoy.getMonth()+1).padStart(2,'0')}`
const mes = ref(mesActual)
const meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']
const labelMes = computed(() => { const [y,m] = mes.value.split('-'); return `${meses[+m-1]} ${y}` })

const presupuestos = ref<Presupuesto[]>([])
const gastosDiarios = ref<any[]>([])
const showForm = ref(false)
const editId = ref<number | null>(null)
const catPersonalizada = ref('')

const categorias = ref(['Alimentos','Transporte','Servicios','Salud','Educación','Hogar','Ocio','Ropa','Mascotas','Otros'])
const form = ref({ categoria: '', monto: 0 })

const gastoPorCategoria = computed(() => {
  const map: Record<string, number> = {}
  for (const g of gastosDiarios.value) {
    map[g.categoria] = (map[g.categoria] || 0) + Number(g.monto_ars || g.monto)
  }
  return map
})

const totalPresupuestado = computed(() => presupuestos.value.reduce((a, p) => a + Number(p.monto), 0))
const totalGastado = computed(() => Object.values(gastoPorCategoria.value).reduce((a, v) => a + v, 0))
const porcentajeTotal = computed(() => {
  if (!totalPresupuestado.value) return 0
  return Math.round((totalGastado.value / totalPresupuestado.value) * 100)
})

const pct = (p: Presupuesto) => {
  const g = gastoPorCategoria.value[p.categoria] || 0
  return p.monto ? Math.round((g / p.monto) * 100) : 0
}
const pctClass = (p: Presupuesto) => {
  const v = pct(p)
  if (v > 90) return 'text-expense'
  if (v > 70) return 'text-warning-app'
  return 'text-income'
}

onMounted(cargar)

async function cargar() {
  try {
    presupuestos.value = (await select('presupuestos')) ?? []
    gastosDiarios.value = (await selectByMonth('gastos_diarios', 'fecha', mes.value)) ?? []
  } catch (e) { console.error(e) }
}

const cambiarMes = (d: number) => {
  const [y,m] = mes.value.split('-').map(Number)
  const nd = new Date(y, m - 1 + d, 1)
  mes.value = `${nd.getFullYear()}-${String(nd.getMonth()+1).padStart(2,'0')}`
  cargar()
}

function abrirForm(p?: Presupuesto) {
  if (p) { editId.value = p.id; form.value = { categoria: p.categoria, monto: p.monto } }
  else { editId.value = null; form.value = { categoria: '', monto: 0 } }
  catPersonalizada.value = ''
  showForm.value = true
}

async function guardar() {
  let cat = form.value.categoria
  if (cat === '__nueva__') {
    if (!catPersonalizada.value.trim()) { toast.warning('Ingresá la categoría'); return }
    cat = catPersonalizada.value.trim()
    if (!categorias.value.includes(cat)) categorias.value.push(cat)
  }
  if (!cat) { toast.warning('Seleccioná una categoría'); return }
  if (!form.value.monto || form.value.monto <= 0) { toast.warning('Monto inválido'); return }

  const payload = { categoria: cat, monto: form.value.monto }
  try {
    if (editId.value) await update('presupuestos', editId.value, payload)
    else await insert('presupuestos', payload)
    showForm.value = false
    await cargar()
  } catch (e: any) { toast.error(mensajeAmigable(e)) }
}

async function eliminar(id: number) {
  if (!confirm('¿Eliminar este presupuesto?')) return
  try { await remove('presupuestos', id); await cargar() }
  catch (e: any) { toast.error(mensajeAmigable(e)) }
}
</script>

<style scoped>
.text-warning-app { color: var(--clr-warning) !important; }
</style>
