<!-- CardInfo.vue -->
<template>
  <div class="card card-info shadow-sm text-center">
    <div class="card-body py-3">
      <h6 class="titulo mb-1">{{ title }}</h6>
      <p class="valor mb-0">{{ formattedValue }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, unref, Ref } from "vue"

interface Props {
  title: string
  value: number | Ref<number>
}

const props = defineProps<Props>()

const formattedValue = computed(() => {
  const val = unref(props.value)
  return `$${val.toLocaleString()}`
})
</script>

<style scoped>
.card-info {
  border-radius: 14px;
  border: none;
}

.titulo {
  font-size: 14px;
  color: #555;
}

.valor {
  font-size: 20px;
  font-weight: 600;
  color: #0d6efd;
}
</style>
