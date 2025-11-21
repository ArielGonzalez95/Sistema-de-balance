<template>
  <nav class="navbar-mobile">

    <router-link to="/" :class="{ active: isActive('/') }" class="item">
      <i class="bi bi-grid"></i>
      <span>Inicio</span>
    </router-link>

    <router-link to="/ingresos" :class="{ active: isActive('/ingresos') }" class="item">
      <i class="bi bi-cash-stack"></i>
      <span>Ingresos</span>
    </router-link>

    <router-link to="/gastos-diarios" :class="{ active: isActive('/gastos-diarios') }" class="item">
      <i class="bi bi-wallet2"></i>
      <span>Diarios</span>
    </router-link>

    <router-link to="/gastos-fijos" :class="{ active: isActive('/gastos-fijos') }" class="item">
      <i class="bi bi-cash"></i>
      <span>Fijos</span>
    </router-link>

    <router-link to="/presupuesto" :class="{ active: isActive('/presupuesto') }" class="item">
      <i class="bi bi-graph-up"></i>
      <span>Presupuesto</span>
    </router-link>

    <router-link to="/ahorro" :class="{ active: isActive('/ahorro') }" class="item">
      <i class="bi bi-piggy-bank"></i>
      <span>Ahorros</span>
    </router-link>

    <router-link to="/config" :class="{ active: isActive('/config') }" class="item">
      <i class="bi bi-gear"></i>
      <span>Config</span>
    </router-link>

  </nav>
</template>

<script setup lang="ts">
import { useRoute } from "vue-router"

const route = useRoute()

const isActive = (path: string) => {
  return route.path === path
}
</script>

<style scoped>
.navbar-mobile {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 70px;
  background: #ffffff;
  border-top: 1px solid #e0e0e0;
  display: flex;
  justify-content: space-between;
  padding: 0 10px;
  z-index: 999;
  box-shadow: 0 -2px 10px rgba(0,0,0,0.08);
}

.navbar-mobile a {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #777;
  text-decoration: none;
  font-size: 12px;
}

.navbar-mobile a i {
  font-size: 22px;
  margin-bottom: 4px;
  line-height: 1;
}

.navbar-mobile a.active {
  color: #0d6efd;
  font-weight: 600;
}

.navbar-mobile a.active i {
  color: #0d6efd;
}
</style>
