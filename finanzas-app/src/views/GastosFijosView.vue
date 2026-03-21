<template>
  <div class="page">

    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h1 class="page-title"><i class="bi bi-receipt me-2" style="color:var(--clr-warning)"></i>Gastos fijos</h1>
      <button class="btn btn-sm" style="background:var(--clr-warning);color:#fff;border-radius:10px;"
        @click="mostrarForm = !mostrarForm">
        <i :class="mostrarForm ? 'bi bi-x-lg' : 'bi bi-plus-lg'"></i>
      </button>
    </div>

    <!-- Total mensual -->
    <div class="sum-card mb-3" style="border-left:4px solid var(--clr-warning)">
      <div class="sc-label">Total mensual estimado</div>
      <div class="sc-value" style="color:var(--clr-warning)">${{ Number(totalMensual).toLocaleString() }}</div>
    </div>

    <!-- Formulario -->
    <div class="card mb-3" v-if="mostrarForm">
      <div class="card-body">
        <p class="fw-bold mb-3" style="font-size:15px;">{{ editId ? 'Editar gasto' : 'Nuevo gasto fijo' }}</p>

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
          <label class="form-label">Fecha de inicio</label>
          <input type="date" class="form-control" v-model="form.fecha_inicio" />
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
    <p class="section-label">Listado</p>

    <div class="empty-state" v-if="gastos.length === 0">
      <i class="bi bi-receipt"></i>
      No hay gastos fijos registrados.
    </div>

    <div v-for="g in gastos" :key="g.id" class="fin-item">
      <div class="d-flex align-items-center gap-2" style="flex:1;min-width:0;">
        <div class="period-badge" :style="badgeStyle(g.periodicidad)">
          {{ g.periodicidad?.slice(0,3) }}
        </div>
        <div style="min-width:0;">
          <div class="fi-main">{{ g.nombre }}</div>
          <div class="fi-sub">Desde {{ g.fecha_inicio }}</div>
        </div>
      </div>
      <div class="d-flex align-items-center gap-2">
        <span style="color:var(--clr-warning);font-weight:700;font-size:14px;">${{ Number(g.monto).toLocaleString() }}</span>
        <button class="btn btn-icon btn-outline-secondary" @click="editar(g)">
          <i class="bi bi-pencil" style="font-size:12px;"></i>
        </button>
        <button class="btn btn-icon btn-outline-danger" @click="eliminar(g.id)">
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
import { insert, update, remove, select } from '@/services/dataService'
import { useToast, mensajeAmigable } from '@/composables/useToast'

const toast = useToast()

interface GastoFijo { id: number; nombre: string; monto: number; periodicidad: string; fecha_inicio: string }

const gastos = ref<GastoFijo[]>([])
const mostrarForm = ref(false)
const editId = ref<number | null>(null)
const hoy = new Date().toISOString().slice(0,10)

const form = ref({ nombre: '', monto: 0, periodicidad: '', fecha_inicio: hoy })

const totalMensual = computed(() =>
  gastos.value.reduce((a, g) => {
    if (g.periodicidad === 'Mensual') return a + g.monto
    if (g.periodicidad === 'Semanal') return a + g.monto * 4.3
    if (g.periodicidad === 'Anual')   return a + g.monto / 12
    return a
  }, 0).toFixed(0)
)

onMounted(cargar)

async function cargar() {
  try { gastos.value = (await select('gastos_fijos')) ?? [] }
  catch (e) { console.error(e) }
}

async function guardar() {
  if (!form.value.nombre.trim()) { toast.warning('Ingresá un nombre'); return }
  if (!form.value.monto || form.value.monto <= 0) { toast.warning('Monto inválido'); return }
  if (!form.value.periodicidad) { toast.warning('Seleccioná la periodicidad'); return }

  const payload = { nombre: form.value.nombre.trim(), monto: form.value.monto, periodicidad: form.value.periodicidad, fecha_inicio: form.value.fecha_inicio }
  try {
    if (editId.value) await update('gastos_fijos', editId.value, payload)
    else await insert('gastos_fijos', payload)
    cancelar()
    await cargar()
  } catch (e: any) { toast.error(mensajeAmigable(e)) }
}

function editar(g: GastoFijo) {
  editId.value = g.id
  form.value = { nombre: g.nombre, monto: g.monto, periodicidad: g.periodicidad, fecha_inicio: g.fecha_inicio }
  mostrarForm.value = true
}

async function eliminar(id: number) {
  if (!confirm('¿Eliminar este gasto fijo?')) return
  try { await remove('gastos_fijos', id); await cargar() }
  catch (e: any) { toast.error(mensajeAmigable(e)) }
}

function cancelar() {
  mostrarForm.value = false
  editId.value = null
  form.value = { nombre: '', monto: 0, periodicidad: '', fecha_inicio: hoy }
}

function badgeStyle(p: string) {
  const colors: Record<string, string> = { Mensual: '#d97706', Semanal: '#7c3aed', Anual: '#0284c7' }
  return `background:${colors[p] || '#64748b'};color:#fff;`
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
</style>
