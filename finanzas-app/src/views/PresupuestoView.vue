<template>
  <div class="container py-3">
    <h2 class="mb-3">Presupuesto</h2>

    <!-- Total -->
    <div class="card mb-3">
      <div class="card-body text-center">
        <h6>Total Presupuestado</h6>
        <p class="h4">${{ totalPresupuesto }}</p>
      </div>
    </div>

    <!-- Lista de presupuestos -->
    <div class="list-group mb-5">
      <div
        v-for="item in presupuesto"
        :key="item.id"
        class="list-group-item d-flex justify-content-between align-items-center"
      >
        <div>
          <strong>{{ item.categoria }}</strong>
          <br>
          <small class="text-muted">Mensual</small>
        </div>

        <div class="text-end">
          <span class="h6">${{ item.monto }}</span>
          <br>
          <a href="javascript:void(0)" @click="editar(item)">Editar</a>
        </div>
      </div>
    </div>

    <!-- Botón agregar -->
    <button class="btn btn-primary w-100" @click="nuevo">
      Agregar presupuesto
    </button>

    <!-- Formulario -->
    <PresupuestoForm
      v-if="modoForm"
      :editData="itemEditando"
      @cerrar="cerrarForm"
      @guardar="guardar"
    />

    <NavbarMobile />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import NavbarMobile from '@/components/NavbarMobile.vue'
import PresupuestoForm from '@/components/PresupuestoForm.vue'

const presupuesto = ref([
  { id: 1, categoria: "Alimentos", monto: 45000 },
  { id: 2, categoria: "Transporte", monto: 15000 },
  { id: 3, categoria: "Servicios", monto: 30000 }
])

const modoForm = ref(false)
const itemEditando = ref(null)

const totalPresupuesto = computed(() =>
  presupuesto.value.reduce((t, i) => t + i.monto, 0)
)

function nuevo() {
  itemEditando.value = null
  modoForm.value = true
}

function editar(item) {
  itemEditando.value = { ...item }
  modoForm.value = true
}

function cerrarForm() {
  modoForm.value = false
}

function guardar(data) {
  if (data.id) {
    // edición
    const idx = presupuesto.value.findIndex(x => x.id === data.id)
    presupuesto.value[idx] = data
  } else {
    // nuevo
    presupuesto.value.push({
      ...data,
      id: Date.now()
    })
  }

  cerrarForm()
}
</script>
