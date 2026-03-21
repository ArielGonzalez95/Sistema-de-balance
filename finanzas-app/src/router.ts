import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from './store/authStore'

import LoginView        from './views/LoginView.vue'
import RegisterView     from './views/RegisterView.vue'
import ResetPasswordView from './views/ResetPasswordView.vue'
import DashboardView    from './views/DashboardView.vue'
import IngresosView     from './views/IngresosView.vue'
import GastosDiariosView from './views/GastosDiariosView.vue'
import GastosFijosView  from './views/GastosFijosView.vue'
import TarjetasView     from './views/TarjetasView.vue'
import PresupuestoView  from './views/PresupuestoView.vue'
import AhorroView       from './views/AhorroView.vue'
import ConfiguracionView  from './views/ConfiguracionView.vue'
import InversionesView    from './views/InversionesView.vue'
import CriptoView         from './views/CriptoView.vue'

const routes = [
  // Públicas
  { path: '/login',          name: 'login',          component: LoginView,         meta: { public: true } },
  { path: '/register',       name: 'register',       component: RegisterView,      meta: { public: true } },
  { path: '/reset-password', name: 'reset-password', component: ResetPasswordView, meta: { public: true } },
  // Privadas
  { path: '/',               name: 'dashboard',      component: DashboardView    },
  { path: '/ingresos',       name: 'ingresos',       component: IngresosView     },
  { path: '/gastos-diarios', name: 'gastos-diarios', component: GastosDiariosView },
  { path: '/gastos-fijos',   name: 'gastos-fijos',   component: GastosFijosView  },
  { path: '/tarjetas',       name: 'tarjetas',       component: TarjetasView     },
  { path: '/presupuesto',    name: 'presupuesto',    component: PresupuestoView  },
  { path: '/ahorro',         name: 'ahorro',         component: AhorroView       },
  { path: '/inversiones',    name: 'inversiones',    component: InversionesView   },
  { path: '/cripto',         name: 'cripto',         component: CriptoView        },
  { path: '/config',         name: 'config',         component: ConfiguracionView },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  const authStore = useAuthStore()

  // Ruta privada sin sesión → login
  if (!to.meta.public && !authStore.isAuthenticated) {
    return { name: 'login' }
  }

  // Ruta pública con sesión → dashboard (excepto reset-password)
  if (to.meta.public && to.name !== 'reset-password' && authStore.isAuthenticated) {
    return { name: 'dashboard' }
  }
})

export default router
