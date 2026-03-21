<template>
  <div class="page">

    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h1 class="page-title"><i class="bi bi-wallet2 me-2" style="color:var(--clr-income)"></i>Ingresos</h1>
      <button class="btn btn-sm" style="background:var(--clr-income);color:#fff;border-radius:10px;"
        @click="mostrarForm = !mostrarForm">
        <i :class="mostrarForm ? 'bi bi-x-lg' : 'bi bi-plus-lg'"></i>
      </button>
    </div>

    <!-- Mes selector -->
    <div class="d-flex align-items-center gap-2 mb-3">
      <button class="btn btn-sm btn-outline-secondary" style="border-radius:8px;" @click="cambiarMes(-1)">
        <i class="bi bi-chevron-left"></i>
      </button>
      <span style="font-size:13px;font-weight:600;color:var(--clr-text);flex:1;text-align:center;">
        {{ labelMes }}
      </span>
      <button class="btn btn-sm btn-outline-secondary" style="border-radius:8px;"
        @click="cambiarMes(1)" :disabled="mes >= mesActual">
        <i class="bi bi-chevron-right"></i>
      </button>
    </div>

    <!-- Total del mes -->
    <div class="sum-card mb-3" style="border-left:4px solid var(--clr-income)">
      <div class="sc-label">Total del mes</div>
      <div class="sc-value text-income">${{ total.toLocaleString() }}</div>
    </div>

    <!-- Formulario -->
    <div class="card mb-3" v-if="mostrarForm">
      <div class="card-body">
        <p class="fw-bold mb-3" style="font-size:15px;">{{ editId ? 'Editar ingreso' : 'Nuevo ingreso' }}</p>

        <div class="mb-3">
          <label class="form-label">Monto</label>
          <input type="number" class="form-control" v-model.number="form.monto" placeholder="Ej: 150000" inputmode="decimal" />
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
          <input type="text" class="form-control" v-model="catPersonalizada" placeholder="Ej: Trabajo freelance" />
        </div>

        <div class="mb-3">
          <label class="form-label">Descripción (opcional)</label>
          <input type="text" class="form-control" v-model="form.descripcion" placeholder="Ej: Sueldo enero" />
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

    <!-- Lista -->
    <p class="section-label">Registros</p>

    <div class="empty-state" v-if="ingresos.length === 0">
      <i class="bi bi-wallet2"></i>
      No hay ingresos en {{ labelMes }}.
    </div>

    <div v-for="ing in ingresos" :key="ing.id" class="fin-item">
      <div>
        <div class="fi-main">{{ ing.descripcion || ing.categoria }}</div>
        <div class="fi-sub">
          <span class="cat-badge me-1">{{ ing.categoria }}</span>
          {{ ing.fecha }}
        </div>
      </div>
      <div class="d-flex align-items-center gap-2">
        <span class="text-income fw-bold" style="font-size:15px;">${{ Number(ing.monto).toLocaleString() }}</span>
        <button class="btn btn-icon btn-outline-secondary" @click="editar(ing)">
          <i class="bi bi-pencil" style="font-size:12px;"></i>
        </button>
        <button class="btn btn-icon btn-outline-danger" @click="eliminar(ing.id)">
          <i class="bi bi-trash" style="font-size:12px;"></i>
        </button>
      </div>
    </div>

    <NavbarMobile />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import NavbarMobile from '@/components/NavbarMobile.vue'
import { insert, update, remove, selectByMonth } from '@/services/dataService'
import { useToast, mensajeAmigable } from '@/composables/useToast'

const toast = useToast()

interface Ingreso { id: number; monto: number; categoria: string; descripcion?: string; fecha: string }

const hoy = new Date()
const mesActual = `${hoy.getFullYear()}-${String(hoy.getMonth()+1).padStart(2,'0')}`
const mes = ref(mesActual)
const meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']
const labelMes = computed(() => { const [y,m] = mes.value.split('-'); return `${meses[+m-1]} ${y}` })

const ingresos = ref<Ingreso[]>([])
const mostrarForm = ref(false)
const editId = ref<number | null>(null)
const catPersonalizada = ref('')
const categorias = ref(['Sueldo','Extra','Venta','Devolución','Freelance','Regalo','Alquiler'])

const form = ref({ monto: 0, categoria: '', descripcion: '', fecha: hoy.toISOString().slice(0,10) })
const total = computed(() => ingresos.value.reduce((a, i) => a + Number(i.monto), 0))

onMounted(cargar)

async function cargar() {
  try { ingresos.value = (await selectByMonth('ingresos', 'fecha', mes.value)) ?? [] }
  catch (e) { console.error(e) }
}

const cambiarMes = (d: number) => {
  const [y,m] = mes.value.split('-').map(Number)
  const nd = new Date(y, m - 1 + d, 1)
  mes.value = `${nd.getFullYear()}-${String(nd.getMonth()+1).padStart(2,'0')}`
  cargar()
}

async function guardar() {
  if (!form.value.monto || form.value.monto <= 0) { toast.warning('Ingresá un monto válido'); return }
  let cat = form.value.categoria
  if (cat === '__nueva__') {
    if (!catPersonalizada.value.trim()) { toast.warning('Ingresá la nueva categoría'); return }
    cat = catPersonalizada.value.trim()
    if (!categorias.value.includes(cat)) categorias.value.push(cat)
  }
  if (!cat) { toast.warning('Seleccioná una categoría'); return }

  const payload = { monto: form.value.monto, categoria: cat, descripcion: form.value.descripcion, fecha: form.value.fecha }
  try {
    if (editId.value) await update('ingresos', editId.value, payload)
    else await insert('ingresos', payload)
    cancelar()
    await cargar()
  } catch (e: any) { toast.error(mensajeAmigable(e)) }
}

function editar(ing: Ingreso) {
  editId.value = ing.id
  form.value = { monto: ing.monto, categoria: ing.categoria, descripcion: ing.descripcion || '', fecha: ing.fecha }
  mostrarForm.value = true
}

async function eliminar(id: number) {
  if (!confirm('¿Eliminar este ingreso?')) return
  try { await remove('ingresos', id); await cargar() }
  catch (e: any) { toast.error(mensajeAmigable(e)) }
}

function cancelar() {
  mostrarForm.value = false
  editId.value = null
  catPersonalizada.value = ''
  form.value = { monto: 0, categoria: '', descripcion: '', fecha: hoy.toISOString().slice(0,10) }
}
</script>
