import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface Gasto {
  id: string
  categoria: string
  monto: number
  descripcion: string
  fecha: string
}

export const useGastosDiariosStore = defineStore('gastosDiarios', () => {
  const gastos = ref<Gasto[]>([])

  const agregarGasto = (gasto: Omit<Gasto, 'id'>) => {
    const nuevoGasto: Gasto = {
      ...gasto,
      id: Date.now().toString()
    }
    gastos.value.push(nuevoGasto)
  }

  const eliminarGasto = (id: string) => {
    gastos.value = gastos.value.filter(g => g.id !== id)
  }

  const totalGastos = computed(() => {
    return gastos.value.reduce((sum, gasto) => sum + gasto.monto, 0)
  })

  const gastosPorCategoria = computed(() => {
    return gastos.value.reduce((acc, gasto) => {
      acc[gasto.categoria] = (acc[gasto.categoria] || 0) + gasto.monto
      return acc
    }, {} as Record<string, number>)
  })

  return {
    gastos,
    agregarGasto,
    eliminarGasto,
    totalGastos,
    gastosPorCategoria
  }
})
