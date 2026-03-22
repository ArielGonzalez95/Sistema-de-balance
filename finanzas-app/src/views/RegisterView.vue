<template>
  <div class="auth-page">
    <div class="auth-card">

      <div class="auth-logo"><img src="/LogoManguitos.svg" alt="Manguitos" style="width:72px;height:72px;" /></div>
      <h1 class="auth-title">Crear cuenta</h1>
      <p class="auth-subtitle">Empezá a controlar tus finanzas</p>

      <!-- Success -->
      <div v-if="registrado" class="auth-success">
        <i class="bi bi-envelope-check-fill me-2"></i>
        <div>
          <strong>¡Cuenta creada!</strong><br>
          <span style="font-size:13px;">Revisá tu email para confirmar la cuenta, luego iniciá sesión.</span>
        </div>
      </div>

      <!-- Error -->
      <div class="auth-error" v-else-if="error">
        <i class="bi bi-exclamation-circle me-1"></i>{{ error }}
      </div>

      <template v-if="!registrado">
        <div class="mb-3">
          <label class="form-label">Email</label>
          <input type="email" class="form-control" v-model="form.email"
            placeholder="tu@email.com" autocomplete="email" />
        </div>

        <div class="mb-3">
          <label class="form-label">Contraseña</label>
          <div class="input-pass">
            <input :type="showPass ? 'text' : 'password'" class="form-control"
              v-model="form.password" placeholder="Mínimo 6 caracteres" autocomplete="new-password" />
            <button class="pass-toggle" @click="showPass = !showPass" type="button">
              <i :class="showPass ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
            </button>
          </div>
        </div>

        <div class="mb-3">
          <label class="form-label">Confirmar contraseña</label>
          <input :type="showPass ? 'text' : 'password'" class="form-control"
            v-model="form.confirm" placeholder="Repetí la contraseña" autocomplete="new-password" />
        </div>

        <button class="btn btn-primary w-100 auth-btn" @click="register" :disabled="cargando">
          <span v-if="cargando" class="spinner-border spinner-border-sm me-2"></span>
          {{ cargando ? 'Creando cuenta...' : 'Crear cuenta' }}
        </button>
      </template>

      <div class="auth-footer">
        ¿Ya tenés cuenta?
        <router-link to="/login" class="auth-link">Iniciá sesión</router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '@/store/authStore'

const authStore = useAuthStore()

const form = ref({ email: '', password: '', confirm: '' })
const cargando = ref(false)
const error = ref('')
const registrado = ref(false)
const showPass = ref(false)

async function register() {
  error.value = ''
  if (!form.value.email) { error.value = 'Ingresá tu email.'; return }
  if (form.value.password.length < 6) { error.value = 'La contraseña debe tener al menos 6 caracteres.'; return }
  if (form.value.password !== form.value.confirm) { error.value = 'Las contraseñas no coinciden.'; return }

  cargando.value = true
  try {
    await authStore.register(form.value.email, form.value.password)
    registrado.value = true
  } catch (e: any) {
    if (e.message.includes('already registered')) error.value = 'Este email ya tiene una cuenta.'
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
