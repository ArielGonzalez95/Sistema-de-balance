<template>
  <div class="chart-container">
    <canvas ref="chart"></canvas>
  </div>
</template>

<script lang="ts" setup>
import { ref, watch, onMounted } from "vue"
import { Chart, registerables } from "chart.js"

Chart.register(...registerables)

interface Props {
  ingresos: number
  gastosFijos: number
  gastosDiarios: number
  ahorro?: number
}

const props = defineProps<Props>()

const chart = ref<HTMLCanvasElement | null>(null)
let myChart: Chart | null = null

const renderChart = () => {
  if (!chart.value) return

  // Destruir chart anterior
  if (myChart) myChart.destroy()

  const data = {
    labels: ["Gastos fijos", "Gastos diarios", "Ingresos"],
    datasets: [
      {
        data: [props.gastosFijos, props.gastosDiarios, props.ingresos],
        backgroundColor: ["#3a5dae", "#ff6b6b", "#6bcf6b"],
        borderWidth: 1
      }
    ]
  }

  myChart = new Chart(chart.value, {
    type: "doughnut",
    data,
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            boxWidth: 20,
            padding: 15,
            font: { size: 14 }
          }
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              const value = context.raw as number
              return `${context.label}: $${value.toLocaleString()}`
            }
          }
        }
      }
    }
  })
}

onMounted(() => renderChart())

watch([() => props.ingresos, () => props.gastosFijos, () => props.gastosDiarios], () => {
  renderChart()
})
</script>

<style scoped>
.chart-container {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
