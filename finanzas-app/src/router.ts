import { createRouter, createWebHistory } from 'vue-router'

import DashboardView     from './views/DashboardView.vue'
import IngresosView      from './views/IngresosView.vue'
import GastosDiariosView from './views/GastosDiariosView.vue'
import GastosFijosView   from './views/GastosFijosView.vue'
import TarjetasView      from './views/TarjetasView.vue'
import PresupuestoView   from './views/PresupuestoView.vue'
import AhorroView        from './views/AhorroView.vue'
import ConfiguracionView from './views/ConfiguracionView.vue'

const routes = [
  { path: '/',               name: 'dashboard',      component: DashboardView     },
  { path: '/ingresos',       name: 'ingresos',       component: IngresosView      },
  { path: '/gastos-diarios', name: 'gastos-diarios', component: GastosDiariosView },
  { path: '/gastos-fijos',   name: 'gastos-fijos',   component: GastosFijosView   },
  { path: '/tarjetas',       name: 'tarjetas',       component: TarjetasView      },
  { path: '/presupuesto',    name: 'presupuesto',    component: PresupuestoView   },
  { path: '/ahorro',         name: 'ahorro',         component: AhorroView        },
  { path: '/config',         name: 'config',         component: ConfiguracionView },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
