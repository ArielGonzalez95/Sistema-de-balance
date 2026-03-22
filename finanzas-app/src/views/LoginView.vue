<template>
  <div class="auth-page">
    <div class="auth-card">

      <!-- Logo -->
      <div class="auth-logo"><img src="/LogoManguitos.svg" alt="Manguitos" style="width:72px;height:72px;" /></div>
      <h1 class="auth-title">Manguitos</h1>
      <p class="auth-subtitle">Iniciá sesión en tu cuenta</p>

      <!-- Error general -->
      <div class="auth-error" v-if="error">
        <i class="bi bi-exclamation-circle me-1"></i>{{ error }}
      </div>

      <!-- Form -->
      <div class="mb-3">
        <label class="form-label">Email</label>
        <input
          type="email"
          class="form-control"
          v-model="form.email"
          placeholder="tu@email.com"
          autocomplete="email"
          @keyup.enter="login"
        />
      </div>

      <div class="mb-1">
        <label class="form-label">Contraseña</label>
        <div class="input-pass">
          <input
            :type="showPass ? 'text' : 'password'"
            class="form-control"
            v-model="form.password"
            placeholder="••••••••"
            autocomplete="current-password"
            @keyup.enter="login"
          />
          <button class="pass-toggle" @click="showPass = !showPass" type="button">
            <i :class="showPass ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
          </button>
        </div>
      </div>

      <div class="text-end mb-3">
        <router-link to="/reset-password" class="auth-link" style="font-size:13px;">
          ¿Olvidaste tu contraseña?
        </router-link>
      </div>

      <button class="btn btn-primary w-100 auth-btn" @click="login" :disabled="cargando">
        <span v-if="cargando" class="spinner-border spinner-border-sm me-2"></span>
        {{ cargando ? 'Ingresando...' : 'Iniciar sesión' }}
      </button>

      <div class="auth-footer">
        ¿No tenés cuenta?
        <router-link to="/register" class="auth-link">Registrate</router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/store/authStore'
import { useToast, mensajeAmigable } from '@/composables/useToast'

const router = useRouter()
const authStore = useAuthStore()
const toast = useToast()

const form = ref({ email: '', password: '' })
const cargando = ref(false)
const error = ref('')
const showPass = ref(false)

async function login() {
  error.value = ''
  if (!form.value.email || !form.value.password) {
    error.value = 'Completá email y contraseña.'
    return
  }
  cargando.value = true
  try {
    await authStore.login(form.value.email, form.value.password)
    router.push('/')
  } catch (e: any) {
    if (e.message.includes('Invalid login')) error.value = 'Email o contraseña incorrectos.'
    else error.value = e.message
  } finally {
    cargando.value = false
  }
}


</script>

<style scoped>
.input-pass { position: relative; }
.pass-toggle {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: var(--clr-muted);
  cursor: pointer;
  padding: 0;
  font-size: 16px;
}
</style>
