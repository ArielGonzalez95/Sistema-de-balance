<template>
  <div class="auth-page">
    <div class="auth-card" style="text-align:center;">
      <div style="font-size:52px;margin-bottom:12px;">🔐</div>
      <h2 style="font-size:20px;font-weight:700;margin-bottom:6px;">Verificá tu identidad</h2>
      <p style="font-size:14px;color:var(--clr-muted);margin-bottom:24px;">
        Usá Face ID o tu huella dactilar para continuar en Manguitos.
      </p>

      <div v-if="error" class="auth-error mb-3">
        <i class="bi bi-exclamation-circle me-1"></i>{{ error }}
      </div>

      <button class="btn btn-primary w-100 auth-btn" @click="verificar" :disabled="verificando">
        <span v-if="verificando" class="spinner-border spinner-border-sm me-2"></span>
        <i v-else class="bi bi-fingerprint me-2" style="font-size:16px;"></i>
        {{ verificando ? 'Verificando...' : 'Verificar con Face ID / huella' }}
      </button>

      <button
        class="btn btn-link w-100 mt-3"
        style="color:var(--clr-muted);font-size:13px;text-decoration:none;"
        @click="salir"
      >
        <i class="bi bi-box-arrow-right me-1"></i>Cerrar sesión
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/store/authStore'
import { loginWithPasskey } from '@/services/passkeyService'

const router = useRouter()
const route  = useRoute()
const authStore = useAuthStore()

const verificando = ref(false)
const error = ref('')

async function verificar() {
  error.value = ''
  verificando.value = true
  try {
    await loginWithPasskey(authStore.user.email)
    // biometricVerified ya se setea dentro de loginWithPasskey
    const redirect = (route.query.redirect as string) || '/'
    router.push(redirect)
  } catch (e: any) {
    if (e.name === 'NotAllowedError') {
      error.value = 'Verificación cancelada. Tocá el botón para intentar de nuevo.'
    } else {
      error.value = e.message || 'Error al verificar.'
    }
  } finally {
    verificando.value = false
  }
}

async function salir() {
  await authStore.logout()
  router.push('/login')
}

onMounted(() => {
  verificar()
})
</script>
