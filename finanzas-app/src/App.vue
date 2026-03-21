<template>
  <router-view />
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
