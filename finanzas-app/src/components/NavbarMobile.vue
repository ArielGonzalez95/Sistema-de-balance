<template>
  <!-- Overlay para cerrar el menú -->
  <div v-if="menuAbierto" class="nav-overlay" @click="menuAbierto = false" />

  <!-- Menú "Más" (sube desde abajo) -->
  <Transition name="slide-up">
    <div v-if="menuAbierto" class="nav-more-menu">
      <div class="nav-more-grid">
        <router-link
          v-for="item in secondary"
          :key="item.to"
          :to="item.to"
          :class="['nav-more-item', { active: isActive(item.to) }]"
          @click="menuAbierto = false"
        >
          <i :class="['bi', item.icon]"></i>
          <span>{{ item.label }}</span>
        </router-link>
      </div>
    </div>
  </Transition>

  <!-- Barra principal -->
  <nav class="app-nav">
    <router-link
      v-for="item in primary"
      :key="item.to"
      :to="item.to"
      :class="['nav-item', { active: isActive(item.to) }]"
    >
      <i :class="['bi', item.icon]"></i>
      <span>{{ item.label }}</span>
    </router-link>

    <!-- Botón Más -->
    <button
      :class="['nav-item', 'nav-more-btn', { active: menuAbierto || isSecondaryActive }]"
      @click="menuAbierto = !menuAbierto"
    >
      <i :class="['bi', menuAbierto ? 'bi-x-lg' : 'bi-grid-3x3-gap-fill']"></i>
      <span>Más</span>
    </button>
  </nav>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const menuAbierto = ref(false)

const primary = [
  { to: '/',               icon: 'bi-house-fill',  label: 'Inicio'  },
  { to: '/gastos-diarios', icon: 'bi-bag',         label: 'Diarios' },
  { to: '/tarjetas',       icon: 'bi-credit-card', label: 'Tarjetas'},
  { to: '/ingresos',       icon: 'bi-wallet2',     label: 'Ingresos'},
]

const secondary = [
  { to: '/gastos-fijos',  icon: 'bi-receipt',        label: 'Fijos'       },
  { to: '/presupuesto',   icon: 'bi-pie-chart',      label: 'Presupuesto' },
  { to: '/ahorro',        icon: 'bi-piggy-bank',     label: 'Ahorros'     },
  { to: '/inversiones',   icon: 'bi-graph-up-arrow', label: 'Inversiones' },
  { to: '/cripto',        icon: 'bi-currency-bitcoin',label: 'Cripto'     },
  { to: '/config',        icon: 'bi-gear',           label: 'Config'      },
]

const isActive = (path: string) => route.path === path
const isSecondaryActive = computed(() => secondary.some(i => isActive(i.to)))
</script>

<style scoped>
/* ── Overlay ── */
.nav-overlay {
  position: fixed;
  inset: 0;
  z-index: 997;
  background: rgba(0, 0, 0, 0.35);
}

/* ── Menú secundario ── */
.nav-more-menu {
  position: fixed;
  bottom: calc(var(--nav-height) + env(safe-area-inset-bottom));
  left: 0;
  right: 0;
  z-index: 998;
  background: var(--clr-nav);
  border-top: 1px solid var(--clr-nav-border);
  border-radius: 16px 16px 0 0;
  padding: 16px 12px 8px;
  box-shadow: 0 -4px 24px rgba(0,0,0,0.12);
}

.nav-more-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
}

.nav-more-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  color: var(--clr-nav-icon);
  padding: 12px 4px;
  border-radius: 12px;
  gap: 4px;
  transition: background 0.15s, color 0.15s;
}

.nav-more-item i  { font-size: 22px; line-height: 1; }
.nav-more-item span { font-size: 10px; font-weight: 500; }

.nav-more-item:active,
.nav-more-item.active { color: #818cf8; background: rgba(129,140,248,0.1); }

/* ── Barra principal ── */
.app-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: calc(var(--nav-height) + env(safe-area-inset-bottom));
  padding-bottom: env(safe-area-inset-bottom);
  background: var(--clr-nav);
  display: flex;
  align-items: flex-start;
  padding-top: 6px;
  z-index: 999;
  box-shadow: 0 -1px 0 var(--clr-nav-border);
}

.nav-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  color: var(--clr-nav-icon);
  gap: 2px;
  padding: 6px 0;
  transition: color 0.2s;
}

.nav-item i    { font-size: 24px; line-height: 1; }
.nav-item span { font-size: 10px; font-weight: 500; letter-spacing: 0.01em; }
.nav-item.active { color: #818cf8; }

/* botón sin estilos nativos */
.nav-more-btn {
  background: none;
  border: none;
  cursor: pointer;
}

/* ── Animación slide-up ── */
.slide-up-enter-active,
.slide-up-leave-active { transition: transform 0.25s ease, opacity 0.2s ease; }
.slide-up-enter-from,
.slide-up-leave-to    { transform: translateY(100%); opacity: 0; }
</style>
