<template>
  <router-view v-slot="{ Component }">
    <keep-alive>
      <component :is="Component" />
    </keep-alive>
  </router-view>
  <ToastNotification />
</template>
<script setup>
import ToastNotification from '@/components/ToastNotification.vue'
</script>
<style>
body {
  background: #f5f5f5;
}
</style>
