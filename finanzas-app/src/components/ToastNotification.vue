<template>
  <Teleport to="body">
    <div class="toast-wrapper">
      <TransitionGroup name="toast">
        <div
          v-for="t in toasts"
          :key="t.id"
          :class="['toast-item', `toast-${t.type}`]"
          @click="remove(t.id)"
        >
          <i :class="iconos[t.type]"></i>
          <span>{{ t.message }}</span>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { useToast } from '@/composables/useToast'

const { toasts, remove } = useToast()

const iconos = {
  error:   'bi bi-exclamation-circle-fill',
  success: 'bi bi-check-circle-fill',
  warning: 'bi bi-exclamation-triangle-fill',
  info:    'bi bi-info-circle-fill',
}
</script>

<style scoped>
.toast-wrapper {
  position: fixed;
  top: 16px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: calc(100% - 32px);
  max-width: 420px;
  pointer-events: none;
}

.toast-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
  box-shadow: 0 4px 16px rgba(0,0,0,0.15);
  cursor: pointer;
  pointer-events: all;
  backdrop-filter: blur(8px);
}

.toast-item i { font-size: 16px; flex-shrink: 0; }

.toast-error   { background: #fef2f2; color: #dc2626; border: 1px solid #fca5a5; }
.toast-success { background: #f0fdf4; color: #16a34a; border: 1px solid #86efac; }
.toast-warning { background: #fffbeb; color: #d97706; border: 1px solid #fcd34d; }
.toast-info    { background: #f0f9ff; color: #0284c7; border: 1px solid #7dd3fc; }

[data-theme="dark"] .toast-error   { background: #450a0a; color: #fca5a5; border-color: #dc2626; }
[data-theme="dark"] .toast-success { background: #052e16; color: #86efac; border-color: #16a34a; }
[data-theme="dark"] .toast-warning { background: #451a03; color: #fcd34d; border-color: #d97706; }
[data-theme="dark"] .toast-info    { background: #0c4a6e; color: #7dd3fc; border-color: #0284c7; }

/* Animaciones */
.toast-enter-active { transition: all 0.25s ease; }
.toast-leave-active { transition: all 0.2s ease; }
.toast-enter-from   { opacity: 0; transform: translateY(-12px); }
.toast-leave-to     { opacity: 0; transform: translateY(-8px); }
</style>
