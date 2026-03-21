<template>
  <div class="page">

    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h1 class="page-title"><i class="bi bi-bag me-2" style="color:var(--clr-expense)"></i>Gastos diarios</h1>
      <button class="btn btn-sm" style="background:var(--clr-expense);color:#fff;border-radius:10px;"
        @click="mostrarForm = !mostrarForm">
        <i :class="mostrarForm ? 'bi bi-x-lg' : 'bi bi-plus-lg'"></i>
      </button>
    </div>

    <!-- Mes selector -->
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

    <!-- Total -->
    <div class="sum-card mb-3" style="border-left:4px solid var(--clr-expense)">
      <div class="sc-label">Total del mes</div>
      <div class="sc-value text-expense">${{ totalARS.toLocaleString() }}</div>
    </div>

    <!-- Formulario -->
    <div class="card mb-3" v-if="mostrarForm">
      <div class="card-body">
        <p class="fw-bold mb-3" style="font-size:15px;">{{ editId ? 'Editar gasto' : 'Nuevo gasto' }}</p>

        <!-- Moneda toggle -->
        <div class="mb-3">
          <label class="form-label">Moneda</label>
          <div class="moneda-toggle">
            <button :class="{ active: form.moneda === 'ARS' }" @click="form.moneda = 'ARS'">ARS $</button>
            <button :class="{ active: form.moneda === 'USD' }" @click="form.moneda = 'USD'">USD u$d</button>
          </div>
        </div>

        <div class="mb-3">
          <label class="form-label">Monto ({{ form.moneda }})</label>
          <input type="number" class="form-control" v-model.number="form.monto"
            :placeholder="form.moneda === 'USD' ? 'Ej: 25' : 'Ej: 3500'" inputmode="decimal" />
          <div v-if="form.moneda === 'USD' && dolarVenta" class="mt-1"
            style="font-size:12px;color:var(--clr-muted);">
            ≈ ${{ (form.monto * dolarVenta).toLocaleString() }} ARS (blue ${{ dolarVenta }})
          </div>
        </div>

        <div class="mb-3">
          <label class="form-label">Comercio / Lugar</label>
          <input type="text" class="form-control" v-model="form.comercio" placeholder="Ej: Supermercado Día" />
        </div>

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
          <input type="text" class="form-control" v-model="catPersonalizada" placeholder="Ej: Verdulería" />
        </div>

        <div class="mb-3">
          <label class="form-label">Descripción (opcional)</label>
          <input type="text" class="form-control" v-model="form.descripcion" placeholder="Detalle opcional" />
        </div>

        <div class="mb-3">
          <label class="form-label">Fecha</label>
          <input type="date" class="form-control" v-model="form.fecha" />
        </div>

        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary flex-fill" @click="cancelar">Cancelar</button>
          <button class="btn btn-primary flex-fill" @click="guardar">
            {{ editId ? 'Guardar' : 'Agregar' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Lista agrupada por día -->
    <p class="section-label">Registros</p>

    <div class="empty-state" v-if="gastos.length === 0">
      <i class="bi bi-bag"></i>
      No hay gastos en {{ labelMes }}.
    </div>

    <div v-for="(grupo, fecha) in gastosPorDia" :key="fecha" class="mb-3">
      <div class="d-flex justify-content-between mb-1">
        <span style="font-size:12px;font-weight:700;color:var(--clr-muted);">{{ formatFecha(String(fecha)) }}</span>
        <span style="font-size:12px;font-weight:700;color:var(--clr-expense);">-${{ sumaGrupo(grupo).toLocaleString() }}</span>
      </div>
      <div v-for="g in grupo" :key="g.id" class="fin-item">
        <div>
          <div class="fi-main">{{ g.comercio || g.categoria }}</div>
          <div class="fi-sub">
            <span class="cat-badge me-1">{{ g.categoria }}</span>
            <span v-if="g.moneda === 'USD'" class="badge bg-warning text-dark me-1" style="font-size:10px;">USD</span>
            <span v-if="g.descripcion">{{ g.descripcion }}</span>
          </div>
        </div>
        <div class="d-flex align-items-center gap-2">
          <div class="text-end">
            <div class="text-expense fw-bold" style="font-size:14px;">${{ Number(g.monto_ars || g.monto).toLocaleString() }}</div>
            <div v-if="g.moneda === 'USD'" style="font-size:11px;color:var(--clr-muted);">u$d{{ g.monto }}</div>
          </div>
          <button class="btn btn-icon btn-outline-secondary" @click="editar(g)">
            <i class="bi bi-pencil" style="font-size:12px;"></i>
          </button>
          <button class="btn btn-icon btn-outline-danger" @click="eliminar(g.id)">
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
import { insert, update, remove, selectByMonth } from '@/services/dataService'
import { getDolarBlue } from '@/services/dolarService'
import { useToast, mensajeAmigable } from '@/composables/useToast'

const toast = useToast()

interface Gasto {
  id: number; monto: number; monto_ars?: number; moneda: string;
  categoria: string; comercio?: string; descripcion?: string; fecha: string
}

const hoy = new Date()
const mesActual = `${hoy.getFullYear()}-${String(hoy.getMonth()+1).padStart(2,'0')}`
const mes = ref(mesActual)
const meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']
const labelMes = computed(() => { const [y,m] = mes.value.split('-'); return `${meses[+m-1]} ${y}` })

const gastos = ref<Gasto[]>([])
const mostrarForm = ref(false)
const editId = ref<number | null>(null)
const catPersonalizada = ref('')
const dolarVenta = ref(0)

const categorias = ref(['Supermercado','Comida','Transporte','Farmacia','Higiene','Mascotas','Ocio','Ropa','Servicios','Salud'])
const form = ref({ monto: 0, moneda: 'ARS', comercio: '', categoria: '', descripcion: '', fecha: hoy.toISOString().slice(0,10) })

const totalARS = computed(() =>
  gastos.value.reduce((a, g) => a + Number(g.moneda === 'USD' ? (g.monto_ars || g.monto) : g.monto), 0)
)

const gastosPorDia = computed(() => {
  const grupos: Record<string, Gasto[]> = {}
  for (const g of gastos.value) {
    if (!grupos[g.fecha]) grupos[g.fecha] = []
    grupos[g.fecha].push(g)
  }
  return grupos
})

const sumaGrupo = (arr: Gasto[]) =>
  arr.reduce((a, g) => a + Number(g.moneda === 'USD' ? (g.monto_ars || g.monto) : g.monto), 0)

onMounted(async () => {
  await cargar()
  try { const d = await getDolarBlue(); dolarVenta.value = d.venta } catch {}
})

async function cargar() {
  try { gastos.value = (await selectByMonth('gastos_diarios', 'fecha', mes.value)) ?? [] }
  catch (e) { console.error(e) }
}

const cambiarMes = (d: number) => {
  const [y,m] = mes.value.split('-').map(Number)
  const nd = new Date(y, m - 1 + d, 1)
  mes.value = `${nd.getFullYear()}-${String(nd.getMonth()+1).padStart(2,'0')}`
  cargar()
}

async function guardar() {
  if (!form.value.monto || form.value.monto <= 0) { toast.warning('Monto inválido'); return }
  let cat = form.value.categoria
  if (cat === '__nueva__') {
    if (!catPersonalizada.value.trim()) { toast.warning('Ingresá la categoría'); return }
    cat = catPersonalizada.value.trim()
    if (!categorias.value.includes(cat)) categorias.value.push(cat)
  }
  if (!cat) { toast.warning('Seleccioná una categoría'); return }

  const monto_ars = form.value.moneda === 'USD' && dolarVenta.value
    ? Math.round(form.value.monto * dolarVenta.value) : form.value.monto

  const payload = {
    monto: form.value.monto,
    monto_ars,
    moneda: form.value.moneda,
    comercio: form.value.comercio,
    categoria: cat,
    descripcion: form.value.descripcion,
    fecha: form.value.fecha,
  }

  try {
    if (editId.value) await update('gastos_diarios', editId.value, payload)
    else await insert('gastos_diarios', payload)
    cancelar()
    await cargar()
  } catch (e: any) { toast.error(mensajeAmigable(e)) }
}

function editar(g: Gasto) {
  editId.value = g.id
  form.value = { monto: g.monto, moneda: g.moneda || 'ARS', comercio: g.comercio || '', categoria: g.categoria, descripcion: g.descripcion || '', fecha: g.fecha }
  mostrarForm.value = true
}

async function eliminar(id: number) {
  if (!confirm('¿Eliminar este gasto?')) return
  try { await remove('gastos_diarios', id); await cargar() }
  catch (e: any) { toast.error(mensajeAmigable(e)) }
}

function cancelar() {
  mostrarForm.value = false
  editId.value = null
  catPersonalizada.value = ''
  form.value = { monto: 0, moneda: 'ARS', comercio: '', categoria: '', descripcion: '', fecha: hoy.toISOString().slice(0,10) }
}

function formatFecha(f: string) {
  const d = new Date(f + 'T00:00:00')
  return d.toLocaleDateString('es-AR', { weekday:'long', day:'numeric', month:'long' })
}
</script>
