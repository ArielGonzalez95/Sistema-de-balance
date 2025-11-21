<template>
  <div class="container py-3">
    <h2 class="mb-3">Ahorros</h2>

    <!-- Formulario para nuevo ahorro -->
    <div class="card mb-3">
      <div class="card-body">
        <div class="mb-3">
          <label for="categoria" class="form-label">Categoría / Destino</label>
          <input
            type="text"
            id="categoria"
            class="form-control"
            v-model="nuevaCategoria"
            placeholder="Ej: Fondo Emergencias"
          />
        </div>

        <div class="mb-3">
          <label for="monto" class="form-label">Monto</label>
          <input
            type="number"
            id="monto"
            class="form-control"
            v-model.number="nuevoMonto"
            placeholder="Ej: 1000"
          />
        </div>

        <button class="btn btn-primary" @click="agregarAhorro">
          Guardar Ahorro
        </button>
      </div>
    </div>

    <!-- Lista de ahorros -->
    <div class="row">
      <div
        class="col-6 mb-3"
        v-for="ahorro in ahorros"
        :key="ahorro.id"
      >
        <div class="card shadow-sm text-center">
          <div class="card-body py-2">
            <h6 class="mb-1">{{ ahorro.categoria }}</h6>
            <p class="mb-0">$ {{ ahorro.monto.toLocaleString() }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Barra inferior -->
    <NavbarMobile />
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from "vue"
import { select, insert } from "@/services/dataService"
import NavbarMobile from "@/components/NavbarMobile.vue"

interface Ahorro {
  id: number
  categoria: string
  monto: number
  created_at: string
  updated_at: string
}

// --- Estado ---
const ahorros = ref<Ahorro[]>([])
const nuevaCategoria = ref("")
const nuevoMonto = ref<number>(0)

// --- Lifecycle ---
onMounted(async () => {
  await cargarAhorros()
})

// --- Funciones ---
async function cargarAhorros() {
  try {
    const data = await select("ahorros")
    ahorros.value = data ?? []
  } catch (error) {
    console.error("Error cargando ahorros:", error)
  }
}

async function agregarAhorro() {
  if (!nuevaCategoria.value || nuevoMonto.value <= 0) {
    alert("Ingrese categoría y monto válidos")
    return
  }

  try {
    await insert("ahorros", {
      categoria: nuevaCategoria.value,
      monto: nuevoMonto.value
    })

    // Limpiar formulario
    nuevaCategoria.value = ""
    nuevoMonto.value = 0

    // Recargar lista
    await cargarAhorros()
  } catch (error: any) {
    console.error("Error guardando ahorro:", error)
    alert("No se pudo guardar el ahorro")
  }
}
</script>

<style scoped>
.card h6 {
  font-weight: 600;
  color: #555;
}
.card p {
  font-size: 18px;
  color: #0d6efd;
}
</style>
