import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { createPinia } from 'pinia'
import { useAuthStore } from './store/authStore'

import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap'
import './assets/css/main.css'
import './assets/css/theme.css'
import 'bootstrap-icons/font/bootstrap-icons.css'

;(async () => {
  const app = createApp(App)
  const pinia = createPinia()
  app.use(pinia)

  // Inicializar sesión ANTES de montar para que el router guard funcione
  const authStore = useAuthStore()
  await authStore.init()

  app.use(router)
  app.mount('#app')
})()