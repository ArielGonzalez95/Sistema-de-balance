<template>
  <div class="container py-3">
    <h2 class="mb-3">Ingresos</h2>

    <!-- Formulario -->
    <div class="card mb-3">
      <div class="card-body">

        <!-- Monto -->
        <div class="mb-3">
          <label class="form-label">Monto</label>
          <input
            type="number"
            class="form-control"
            v-model.number="form.monto"
            placeholder="Ej: 150000"
          />
        </div>

        <!-- Categoría -->
        <div class="mb-3">
          <label class="form-label">Categoría</label>
          <select class="form-select" v-model="form.categoria">
            <option disabled value="">Seleccionar categoría</option>
            <option v-for="cat in categorias" :key="cat" :value="cat">
              {{ cat }}
            </option>
            <option value="otra">Otra (personalizada)</option>
          </select>
        </div>

        <!-- Categoría personalizada -->
        <div v-if="form.categoria === 'otra'" class="mb-3">
          <label class="form-label">Nueva categoría</label>
          <input
            type="text"
            class="form-control"
            v-model="categoriaPersonalizada"
            placeholder="Ej: Trabajo freelance"
          />
        </div>

        <!-- Fecha -->
        <div class="mb-3">
          <label class="form-label">Fecha</label>
          <input type="date" class="form-control" v-model="form.fecha" />
        </div>

        <button class="btn btn-primary w-100" @click="guardarIngreso">
          Guardar ingreso
        </button>

      </div>
    </div>

    <!-- Lista de ingresos -->
    <h5 class="mb-2">Ingresos cargados</h5>

    <div v-if="ingresos.length === 0" class="text-muted">No hay ingresos hoy.</div>

    <div class="list-group">
      <div
        class="list-group-item d-flex justify-content-between align-items-center"
        v-for="ing in ingresos"
        :key="ing.id"
      >
        <div>
          <strong>${{ ing.monto }}</strong><br />
          <small class="text-muted">
            {{ ing.categoria }} – {{ ing.fecha }}
          </small>
        </div>

        <button class="btn btn-danger btn-sm" @click="eliminarIngreso(ing.id)">
          X
        </button>
      </div>
    </div>

    <!-- Navbar inferior -->
    <NavbarMobile />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import NavbarMobile from '@/components/NavbarMobile.vue'
import { insert, select, remove } from '@/services/dataService'

interface Ingreso {
  id?: number
  monto: number
  categoria: string
  fecha: string
}

const categorias = ref([
  "Sueldo",
  "Extra",
  "Venta",
  "Devolución",
  "Regalo"
])

const ingresos = ref<Ingreso[]>([])

const form = ref({
  monto: 0,
  categoria: "",
  fecha: new Date().toISOString().slice(0, 10)
})

const categoriaPersonalizada = ref("")

// ----- CARGAR INGRESOS -----
const cargarIngresos = async () => {
  try {
    ingresos.value = (await select('ingresos')) || []
  } catch (e: any) {
    console.error("Error al cargar ingresos:", e.message)
    alert("No se pudieron cargar los ingresos")
  }
}

// ----- GUARDAR INGRESO -----
const guardarIngreso = async () => {
  if (!form.value.monto || form.value.monto <= 0) {
    alert("Ingresá un monto válido")
    return
  }

  let categoriaFinal = form.value.categoria

  if (categoriaFinal === "otra") {
    if (!categoriaPersonalizada.value.trim()) {
      alert("Ingresá una categoría personalizada")
      return
    }
    categoriaFinal = categoriaPersonalizada.value.trim()
    categorias.value.push(categoriaFinal)
  }

  const nuevo: Ingreso = {
    monto: form.value.monto,
    categoria: categoriaFinal,
    fecha: form.value.fecha
  }

  try {
    await insert('ingresos', nuevo)
    await cargarIngresos()

    form.value.monto = 0
    form.value.categoria = ""
    categoriaPersonalizada.value = ""
  } catch (e: any) {
    console.error("Error al guardar ingreso:", e.message)
    alert("No se pudo guardar el ingreso")
  }
}

// ----- ELIMINAR INGRESO -----
const eliminarIngreso = async (id: number) => {
  try {
    await remove('ingresos', id)
    await cargarIngresos()
  } catch (e: any) {
    console.error("Error al eliminar ingreso:", e.message)
    alert("No se pudo eliminar el ingreso")
  }
}

// ----- MONTAJE -----
onMounted(() => {
  cargarIngresos()
})
</script>

<style scoped>
.list-group-item {
  font-size: 14px;
}
</style>
