<template>
  <div class="page">

    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h1 class="page-title"><i class="bi bi-piggy-bank me-2" style="color:var(--clr-savings)"></i>Ahorros</h1>
      <button class="btn btn-sm" style="background:var(--clr-savings);color:#fff;border-radius:10px;"
        @click="mostrarForm = !mostrarForm">
        <i :class="mostrarForm ? 'bi bi-x-lg' : 'bi bi-plus-lg'"></i>
      </button>
    </div>

    <!-- Total -->
    <div class="sum-card mb-3" style="border-left:4px solid var(--clr-savings)">
      <div class="sc-label">Total ahorrado</div>
      <div class="sc-value text-savings">${{ total.toLocaleString() }}</div>
    </div>

    <!-- Formulario -->
    <div class="card mb-3" v-if="mostrarForm">
      <div class="card-body">
        <p class="fw-bold mb-3" style="font-size:15px;">{{ editId ? 'Editar ahorro' : 'Nuevo ahorro' }}</p>

        <div class="mb-3">
          <label class="form-label">Destino / Objetivo</label>
          <input type="text" class="form-control" v-model="form.categoria" placeholder="Ej: Fondo emergencias" />
        </div>

        <div class="mb-3">
          <label class="form-label">Monto</label>
          <input type="number" class="form-control" v-model.number="form.monto" placeholder="Ej: 50000" inputmode="decimal" />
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

    <!-- Lista -->
    <p class="section-label">Registros</p>

    <div class="empty-state" v-if="ahorros.length === 0">
      <i class="bi bi-piggy-bank"></i>
      No hay ahorros registrados.
    </div>

    <div v-for="a in ahorros" :key="a.id" class="fin-item">
      <div>
        <div class="fi-main">{{ a.categoria }}</div>
        <div class="fi-sub">
          <span v-if="a.descripcion">{{ a.descripcion }} · </span>
          {{ a.fecha || a.created_at?.slice(0,10) }}
        </div>
      </div>
      <div class="d-flex align-items-center gap-2">
        <span class="text-savings fw-bold" style="font-size:15px;">${{ Number(a.monto).toLocaleString() }}</span>
        <button class="btn btn-icon btn-outline-secondary" @click="editar(a)">
          <i class="bi bi-pencil" style="font-size:12px;"></i>
        </button>
        <button class="btn btn-icon btn-outline-danger" @click="eliminar(a.id)">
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

interface Ahorro { id: number; categoria: string; monto: number; descripcion?: string; fecha?: string; created_at?: string }

const hoy = new Date()
const ahorros = ref<Ahorro[]>([])
const mostrarForm = ref(false)
const editId = ref<number | null>(null)

const form = ref({ categoria: '', monto: 0, descripcion: '', fecha: hoy.toISOString().slice(0,10) })
const total = computed(() => ahorros.value.reduce((a, i) => a + Number(i.monto), 0))

onMounted(cargar)

async function cargar() {
  try { ahorros.value = (await select('ahorros')) ?? [] }
  catch (e) { console.error(e) }
}

async function guardar() {
  if (!form.value.categoria.trim()) { toast.warning('Ingresá un destino'); return }
  if (!form.value.monto || form.value.monto <= 0) { toast.warning('Monto inválido'); return }

  const payload = { categoria: form.value.categoria, monto: form.value.monto, descripcion: form.value.descripcion, fecha: form.value.fecha }
  try {
    if (editId.value) await update('ahorros', editId.value, payload)
    else await insert('ahorros', payload)
    cancelar()
    await cargar()
  } catch (e: any) { toast.error(mensajeAmigable(e)) }
}

function editar(a: Ahorro) {
  editId.value = a.id
  form.value = { categoria: a.categoria, monto: a.monto, descripcion: a.descripcion || '', fecha: a.fecha || hoy.toISOString().slice(0,10) }
  mostrarForm.value = true
}

async function eliminar(id: number) {
  if (!confirm('¿Eliminar este ahorro?')) return
  try { await remove('ahorros', id); await cargar() }
  catch (e: any) { toast.error(mensajeAmigable(e)) }
}

function cancelar() {
  mostrarForm.value = false
  editId.value = null
  form.value = { categoria: '', monto: 0, descripcion: '', fecha: hoy.toISOString().slice(0,10) }
}
</script>
