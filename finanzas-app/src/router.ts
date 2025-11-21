import { createRouter, createWebHistory } from 'vue-router'

import DashboardView from './views/DashboardView.vue'
import GastosDiariosView from './views/GastosDiariosView.vue'
import GastosFijosView from './views/GastosFijosView.vue'
import ConfiguracionView from './views/ConfiguracionView.vue'
import IngresosView from '@/views/IngresosView.vue'
import PresupuestoView from '@/views/PresupuestoView.vue'
import Ahorro from '@/views/AhorroView.vue'

const routes = [
  { path: '/', name: 'dashboard', component: DashboardView },
  { path: '/gastos-diarios', name: 'gastos-diarios', component: GastosDiariosView },
  { path: '/gastos-fijos', name: 'gastos-fijos', component: GastosFijosView },
  { path: '/config', name: 'config', component: ConfiguracionView },
  { path: '/ingresos', name: 'ingresos', component: IngresosView },
  { path: '/presupuesto', name: 'presupuesto', component: PresupuestoView },
  {path: '/ahorro', name: 'ahorro', component: Ahorro }


]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router