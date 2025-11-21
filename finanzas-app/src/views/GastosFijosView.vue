<template>
  <div class="container py-3">
    <h2 class="mb-3">Gastos fijos</h2>

    <!-- FORMULARIO -->
    <div class="card mb-3">
      <div class="card-body">

        <div class="mb-3">
          <label class="form-label">Nombre</label>
          <input
            type="text"
            class="form-control"
            v-model="form.nombre"
            placeholder="Ej: Alquiler"
          />
        </div>

        <div class="mb-3">
          <label class="form-label">Monto</label>
          <input
            type="number"
            class="form-control"
            v-model.number="form.monto"
            placeholder="Ej: 65000"
          />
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
          <input
            type="date"
            class="form-control"
            v-model="form.fecha_inicio"
          />
        </div>

        <button
          class="btn btn-primary w-100"
          @click="guardarGasto"
        >
          {{ editIndex === -1 ? "Agregar gasto fijo" : "Guardar cambios" }}
        </button>

      </div>
    </div>

    <!-- TOTAL -->
    <div class="alert alert-info">
      Total mensual estimado: <strong>${{ totalMensual }}</strong>
    </div>

    <!-- LISTA -->
    <h5 class="mb-2">Listado</h5>

    <div v-if="gastosFijos.length === 0" class="text-muted">
      No hay gastos fijos registrados.
    </div>

    <div class="list-group">
      <div
        class="list-group-item d-flex justify-content-between align-items-center"
        v-for="(g, index) in gastosFijos"
        :key="g.id"
      >
        <div>
          <strong>{{ g.nombre }}</strong><br />
          <small class="text-muted">
            ${{ g.monto }} — {{ g.periodicidad }} — {{ g.fecha_inicio }}
          </small>
        </div>

        <div class="d-flex gap-2">
          <button class="btn btn-warning btn-sm" @click="editar(index)">✏️</button>
          <button class="btn btn-danger btn-sm" @click="eliminar(index)">X</button>
        </div>
      </div>
    </div>

    <NavbarMobile />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue"
import { insert, select, update, remove } from "@/services/dataService"
import NavbarMobile from "@/components/NavbarMobile.vue"

interface GastoFijo {
  id?: number
  nombre: string
  monto: number
  periodicidad: string
  fecha_inicio: string
}

const gastosFijos = ref<GastoFijo[]>([])
const editIndex = ref(-1)

const form = ref({
  id: 0,
  nombre: "",
  monto: 0,
  periodicidad: "",
  fecha_inicio: new Date().toISOString().slice(0,10)
})

// Cargar gastos desde Supabase
const cargarGastos = async () => {
  try {
    const data = await select("gastos_fijos")
    gastosFijos.value = data ?? []
  } catch (error) {
    console.error("Error cargando gastos fijos:", error)
  }
}

// Guardar o actualizar gasto
const guardarGasto = async () => {
  if (!form.value.nombre.trim()) return alert("Ingresá un nombre")
  if (!form.value.monto || form.value.monto <= 0) return alert("Monto inválido")
  if (!form.value.periodicidad) return alert("Seleccioná una periodicidad")
  if (!form.value.fecha_inicio) return alert("Seleccioná una fecha de inicio")

  const gasto: GastoFijo = {
    nombre: form.value.nombre.trim(),
    monto: form.value.monto,
    periodicidad: form.value.periodicidad,
    fecha_inicio: form.value.fecha_inicio
  }

  try {
    if (editIndex.value !== -1) {
      await update("gastos_fijos", gastosFijos.value[editIndex.value].id!, gasto)
      editIndex.value = -1
    } else {
      await insert("gastos_fijos", gasto)
    }

    form.value = {
      id: 0,
      nombre: "",
      monto: 0,
      periodicidad: "",
      fecha_inicio: new Date().toISOString().slice(0,10)
    }

    await cargarGastos()
  } catch (error) {
    console.error("Error guardando gasto fijo:", error)
    alert("No se pudo guardar el gasto fijo")
  }
}

// Editar gasto
const editar = (i: number) => {
  const g = gastosFijos.value[i]
  form.value.nombre = g.nombre
  form.value.monto = g.monto
  form.value.periodicidad = g.periodicidad
  form.value.fecha_inicio = g.fecha_inicio
  editIndex.value = i
}

// Eliminar gasto
const eliminar = async (i: number) => {
  const g = gastosFijos.value[i]
  try {
    await remove("gastos_fijos", g.id!)
    await cargarGastos()
  } catch (error) {
    console.error("Error eliminando gasto fijo:", error)
    alert("No se pudo eliminar el gasto fijo")
  }
}

// Total mensual
const totalMensual = computed(() => {
  return gastosFijos.value.reduce((acc, g) => {
    if (g.periodicidad === "Mensual") return acc + g.monto
    if (g.periodicidad === "Semanal") return acc + g.monto * 4.3
    if (g.periodicidad === "Anual") return acc + g.monto / 12
    return acc
  }, 0).toFixed(2)
})

onMounted(cargarGastos)
</script>

<style scoped>
.list-group-item {
  font-size: 14px;
}
</style>
