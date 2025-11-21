<template>
  <div class="modal-backdrop-custom">
    <div class="modal-card">
      <h4 class="mb-3">
        {{ editData ? "Editar presupuesto" : "Nuevo presupuesto" }}
      </h4>

      <div class="mb-3">
        <label class="form-label">Categoría</label>
        <select v-model="categoria" class="form-select">
          <option v-for="c in categorias" :key="c">{{ c }}</option>
        </select>
      </div>

      <div class="mb-3">
        <label class="form-label">Monto mensual</label>
        <input type="number" class="form-control" v-model="monto">
      </div>

      <div class="d-flex gap-2">
        <button class="btn btn-secondary w-50" @click="$emit('cerrar')">Cancelar</button>
        <button class="btn btn-primary w-50" @click="guardar">Guardar</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{ editData?: any }>()
const emit = defineEmits(['guardar', 'cerrar'])

const categorias = [
  "Alimentos", "Transporte", "Servicios",
  "Salud", "Educación", "Hogar",
  "Ocio", "Otros"
]

const categoria = ref("Alimentos")
const monto = ref(0)

watch(() => props.editData, (newVal) => {
  if (newVal) {
    categoria.value = newVal.categoria
    monto.value = newVal.monto
  }
})

function guardar() {
  emit("guardar", {
    id: props.editData?.id,
    categoria: categoria.value,
    monto: Number(monto.value)
  })
}
</script>

<style scoped>
.modal-backdrop-custom {
  position: fixed;
  top: 0; left: 0;
  width: 100%; height: 100%;
  background: rgba(0,0,0,0.5);
  display: flex;
  justify-content: center;
  align-items: center;
}

.modal-card {
  background: white;
  padding: 20px;
  width: 90%;
  border-radius: 10px;
}
</style>
