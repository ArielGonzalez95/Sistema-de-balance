import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface ConfiguracionApp {
  moneda: string
  tema: 'light' | 'dark'
  notificaciones: boolean
  idioma: string
}

export const useConfigStore = defineStore('config', () => {
  const configuracion = ref<ConfiguracionApp>({
    moneda: 'ARS',
    tema: 'light',
    notificaciones: true,
    idioma: 'es'
  })

  const actualizarConfig = (nuevaConfig: Partial<ConfiguracionApp>) => {
    configuracion.value = { ...configuracion.value, ...nuevaConfig }
    localStorage.setItem('appConfig', JSON.stringify(configuracion.value))
  }

  const cargarConfig = () => {
    const configGuardada = localStorage.getItem('appConfig')
    if (configGuardada) {
      configuracion.value = JSON.parse(configGuardada)
    }
  }

  const resetearConfig = () => {
    configuracion.value = {
      moneda: 'ARS',
      tema: 'light',
      notificaciones: true,
      idioma: 'es'
    }
    localStorage.removeItem('appConfig')
  }

  return {
    configuracion,
    actualizarConfig,
    cargarConfig,
    resetearConfig
  }
})
