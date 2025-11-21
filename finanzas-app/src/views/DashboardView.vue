<template>
  <div class="container py-3">

    <!-- TOP BAR con Título + Switch Tema -->
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2 class="m-0">Garfios financieros</h2>

      <!-- Switch Tema Con Iconos -->
      <div class="theme-toggle" @click="toggleDarkMode">
        <i v-if="!darkMode" class="bi bi-brightness-high-fill"></i>
        <i v-else class="bi bi-moon-stars-fill"></i>
        <div class="toggle">
          <div :class="{ knob: true, active: darkMode }"></div>
        </div>
      </div>
    </div>

    <!-- Gráfico resumen -->
    <div class="card mb-3">
      <div class="card-body" style="height: 280px;">
        <ChartResumen 
          :gastos-fijos="totalGastosFijos" 
          :gastos-diarios="totalGastosDiarios" 
          :ingresos="ingresos" 
          :ahorro="ahorro"
        />
      </div>
    </div>

    <!-- Tarjetas resumen -->
    <div class="row">
      <div class="col-6 mb-3" v-for="card in resumen" :key="card.titulo">
        <CardInfo :title="card.titulo" :value="card.valor" />
      </div>
    </div>

    <!-- Barra inferior -->
    <NavbarMobile />
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from "vue"
import ChartResumen from "@/components/ChartResumen.vue"
import CardInfo from "@/components/CardInfo.vue"
import NavbarMobile from "@/components/NavbarMobile.vue"
import { select } from "@/services/dataService"

// ---- Totales ----
const ingresos = ref<number>(0)
const totalGastosFijos = ref<number>(0)
const totalGastosDiarios = ref<number>(0)
const gastos = ref<number>(0)
const ahorro = ref<number>(0)
const balance = ref<number>(0)

const resumen = ref([
  { titulo: "Gastos", valor: 0 },
  { titulo: "Ingresos", valor: 0 },
  { titulo: "Ahorro", valor: 0 },
  { titulo: "Balance", valor: 0 }
])

// ---- Tema oscuro ----
const darkMode = ref(false)

onMounted(async () => {
  const saved = localStorage.getItem("theme")
  darkMode.value = saved === "dark"
  document.documentElement.setAttribute("data-theme", saved || "light")

  await cargarDatos()
})

const toggleDarkMode = () => {
  darkMode.value = !darkMode.value
  const theme = darkMode.value ? "dark" : "light"
  document.documentElement.setAttribute("data-theme", theme)
  localStorage.setItem("theme", theme)
}

// ---- Cargar datos desde Supabase ----
async function cargarDatos() {
  try {
    // Ingresos
    const dataIngresos = await select("ingresos")
    ingresos.value = dataIngresos?.reduce((sum: number, r: any) => sum + (r.monto ?? 0), 0) ?? 0

    // Gastos fijos
    const dataGastosFijos = await select("gastos_fijos")
    totalGastosFijos.value = dataGastosFijos?.reduce((sum: number, r: any) => sum + (r.monto ?? 0), 0) ?? 0

    // Gastos diarios
    const dataGastosDiarios = await select("gastos_diarios")
    totalGastosDiarios.value = dataGastosDiarios?.reduce((sum: number, r: any) => sum + (r.monto ?? 0), 0) ?? 0

    // Total gastos
    gastos.value = totalGastosFijos.value + totalGastosDiarios.value

    // Ahorro
    const dataAhorros = await select("ahorros")
    ahorro.value = dataAhorros?.reduce((sum: number, r: any) => sum + (r.monto ?? 0), 0) ?? 0

    // Balance
    balance.value = ingresos.value - gastos.value

    // Actualizamos tarjetas
    resumen.value = [
      { titulo: "Gastos", valor: gastos.value },
      { titulo: "Ingresos", valor: ingresos.value },
      { titulo: "Ahorro", valor: ahorro.value },
      { titulo: "Balance", valor: balance.value }
    ]
  } catch (error) {
    console.error("Error cargando datos del dashboard:", error)
  }
}
</script>

<style scoped>
.theme-toggle {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.theme-toggle i {
  font-size: 22px;
  color: #0d6efd;
}

.toggle {
  width: 46px;
  height: 24px;
  background: #ccc;
  border-radius: 24px;
  position: relative;
  transition: background 0.3s;
}

.knob {
  width: 20px;
  height: 20px;
  background: white;
  border-radius: 50%;
  position: absolute;
  top: 2px;
  left: 2px;
  transition: transform 0.3s ease;
}

.knob.active {
  transform: translateX(22px);
}

.theme-toggle i.bi-moon-stars-fill {
  color: #6b4bff;
}
</style>
