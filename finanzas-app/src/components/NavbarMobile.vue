<template>
  <nav class="app-nav">
    <router-link
      v-for="item in items"
      :key="item.to"
      :to="item.to"
      :class="['nav-item', { active: isActive(item.to) }]"
    >
      <i :class="['bi', item.icon]"></i>
      <span>{{ item.label }}</span>
    </router-link>
  </nav>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()

const items = [
  { to: '/',               icon: 'bi-house-fill',  label: 'Inicio'   },
  { to: '/ingresos',       icon: 'bi-wallet2',     label: 'Ingresos' },
  { to: '/gastos-diarios', icon: 'bi-bag',         label: 'Diarios'  },
  { to: '/gastos-fijos',   icon: 'bi-receipt',     label: 'Fijos'    },
  { to: '/tarjetas',       icon: 'bi-credit-card', label: 'Tarjetas' },
  { to: '/presupuesto',    icon: 'bi-pie-chart',   label: 'Budget'   },
  { to: '/ahorro',         icon: 'bi-piggy-bank',  label: 'Ahorros'  },
  { to: '/config',         icon: 'bi-gear',        label: 'Config'   },
]

const isActive = (path: string) => route.path === path
</script>

<style scoped>
.app-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: var(--nav-height);
  background: var(--clr-nav);
  display: flex;
  align-items: center;
  z-index: 999;
  box-shadow: 0 -1px 0 rgba(255, 255, 255, 0.06);
}

.nav-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  color: #475569;
  gap: 2px;
  padding: 6px 0;
  transition: color 0.2s;
}

.nav-item i {
  font-size: 18px;
  line-height: 1;
}

.nav-item span {
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.01em;
}

.nav-item.active {
  color: #818cf8;
}
</style>
