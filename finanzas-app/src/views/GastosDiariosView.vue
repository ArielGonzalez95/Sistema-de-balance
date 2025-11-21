<template>
  <div class="container py-3">
    <h2 class="mb-3">Gastos diarios</h2>

    <!-- FORMULARIO -->
    <div class="card mb-3">
      <div class="card-body">

        <!-- Monto -->
        <div class="mb-3">
          <label class="form-label">Monto</label>
          <input
            type="number"
            class="form-control"
            v-model.number="form.monto"
            placeholder="Ej: 2500"
          />
        </div>

        <!-- Categoría -->
        <div class="mb-3">
          <label class="form-label">Categoría</label>
          <select class="form-select" v-model="form.categoria">
            <option disabled value="">Seleccionar categoría</option>
            <option v-for="c in categorias" :key="c" :value="c">{{ c }}</option>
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
            placeholder="Ej: Verdulería"
          />
        </div>

        <!-- Fecha -->
        <div class="mb-3">
          <label class="form-label">Fecha</label>
          <input type="date" class="form-control" v-model="form.fecha" />
        </div>

        <button class="btn btn-primary w-100" @click="guardarGasto">
          {{ editIndex === -1 ? "Agregar gasto" : "Guardar cambios" }}
        </button>

      </div>
    </div>

    <!-- LISTA DEL DÍA -->
    <h5 class="mb-2">Gastos cargados</h5>

    <div v-if="gastos.length === 0" class="text-muted">No hay gastos hoy.</div>

    <div class="list-group">
      <div
        class="list-group-item d-flex justify-content-between align-items-center"
        v-for="(g, index) in gastos"
        :key="g.id || index"
      >
        <div>
          <strong>-${{ g.monto }}</strong><br />
          <small class="text-muted">
            {{ g.categoria }} — {{ g.fecha }}
          </small>
        </div>

        <div class="d-flex gap-2">
          <button
            class="btn btn-warning btn-sm"
            @click="editarGasto(index)"
          >
            ✏️
          </button>
          <button
            class="btn btn-danger btn-sm"
            @click="eliminarGasto(index)"
          >
            X
          </button>
        </div>
      </div>
    </div>

    <NavbarMobile />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue"
import NavbarMobile from "@/components/NavbarMobile.vue"
import { insert, select, remove } from "@/services/dataService"

interface Gasto {
  id?: number
  monto: number
  categoria: string
  fecha: string
}

// Categorías iniciales
const categorias = ref([
  "Comida",
  "Transporte",
  "Supermercado",
  "Higiene",
  "Mascotas",
  "Ocio",
  "Salud",
])

const gastos = ref<Gasto[]>([])

const form = ref({
  monto: 0,
  categoria: "",
  fecha: new Date().toISOString().slice(0, 10),
})

const categoriaPersonalizada = ref("")
const editIndex = ref(-1)

// ----- CARGAR DESDE SUPABASE -----
const cargarGastos = async () => {
  try {
    const data = await select("gastos_diarios")
    gastos.value = data ?? []
  } catch (error) {
    console.error("Error cargando gastos diarios:", error)
  }
}

// ----- GUARDAR / EDITAR EN SUPABASE -----
const guardarGasto = async () => {
  if (!form.value.monto || form.value.monto <= 0) {
    alert("Ingresá un monto válido")
    return
  }

  let categoriaFinal = form.value.categoria
  if (categoriaFinal === "otra") {
    if (!categoriaPersonalizada.value.trim()) {
      alert("Ingresá la nueva categoría")
      return
    }
    categoriaFinal = categoriaPersonalizada.value.trim()
    if (!categorias.value.includes(categoriaFinal)) {
      categorias.value.push(categoriaFinal)
    }
  }

  const nuevoGasto: Gasto = {
    monto: form.value.monto,
    categoria: categoriaFinal,
    fecha: form.value.fecha,
  }

  try {
    await insert("gastos_diarios", nuevoGasto)

    // Limpiar formulario
    form.value.monto = 0
    form.value.categoria = ""
    categoriaPersonalizada.value = ""
    editIndex.value = -1

    // Recargar lista
    await cargarGastos()
  } catch (error: any) {
    console.error("Error guardando gasto:", error)
    alert("No se pudo guardar el gasto")
  }
}

// ----- CARGAR GASTO A FORM PARA EDITAR -----
const editarGasto = (i: number) => {
  const g = gastos.value[i]
  form.value.monto = g.monto
  form.value.categoria = g.categoria
  form.value.fecha = g.fecha
  editIndex.value = i
}

// ----- ELIMINAR -----
const eliminarGasto = async (i: number) => {
  const g = gastos.value[i]
  if (g.id) {
    await remove("gastos_diarios", g.id)
  }
  gastos.value.splice(i, 1)
}

onMounted(cargarGastos)
</script>

<style scoped>
.list-group-item {
  font-size: 14px;
}
</style>
