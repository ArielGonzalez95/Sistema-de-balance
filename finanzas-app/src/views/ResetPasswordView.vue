<template>
  <div class="auth-page">
    <div class="auth-card">

      <div class="auth-logo">🔑</div>

      <!-- PASO 1: solicitar email -->
      <template v-if="paso === 'request'">
        <h1 class="auth-title">Recuperar contraseña</h1>
        <p class="auth-subtitle">Te enviamos un link por email.</p>

        <div class="auth-error" v-if="error">
          <i class="bi bi-exclamation-circle me-1"></i>{{ error }}
        </div>

        <div class="auth-success" v-if="enviado">
          <i class="bi bi-envelope-check-fill me-2"></i>
          <div>
            <strong>¡Email enviado!</strong><br>
            <span style="font-size:13px;">Revisá tu bandeja de entrada y seguí el link.</span>
          </div>
        </div>

        <template v-if="!enviado">
          <div class="mb-3">
            <label class="form-label">Tu email</label>
            <input type="email" class="form-control" v-model="email"
              placeholder="tu@email.com" @keyup.enter="sendReset" />
          </div>
          <button class="btn btn-primary w-100 auth-btn" @click="sendReset" :disabled="cargando">
            <span v-if="cargando" class="spinner-border spinner-border-sm me-2"></span>
            {{ cargando ? 'Enviando...' : 'Enviar link' }}
          </button>
        </template>
      </template>

      <!-- PASO 2: nueva contraseña (vino del email) -->
      <template v-else>
        <h1 class="auth-title">Nueva contraseña</h1>
        <p class="auth-subtitle">Elegí una contraseña nueva.</p>

        <div class="auth-error" v-if="error">
          <i class="bi bi-exclamation-circle me-1"></i>{{ error }}
        </div>
        <div class="auth-success" v-if="actualizado">
          <i class="bi bi-check-circle-fill me-2"></i>
          <strong>¡Contraseña actualizada!</strong>
        </div>

        <template v-if="!actualizado">
          <div class="mb-3">
            <label class="form-label">Nueva contraseña</label>
            <input type="password" class="form-control" v-model="newPass" placeholder="Mínimo 6 caracteres" />
          </div>
          <div class="mb-3">
            <label class="form-label">Confirmar contraseña</label>
            <input type="password" class="form-control" v-model="confirmPass" placeholder="Repetí la contraseña" />
          </div>
          <button class="btn btn-primary w-100 auth-btn" @click="setPassword" :disabled="cargando">
            <span v-if="cargando" class="spinner-border spinner-border-sm me-2"></span>
            {{ cargando ? 'Guardando...' : 'Guardar contraseña' }}
          </button>
        </template>
        <div v-if="actualizado" class="text-center mt-3">
          <router-link to="/login" class="auth-link">Ir al inicio de sesión</router-link>
        </div>
      </template>

      <div class="auth-footer" v-if="paso === 'request'">
        <router-link to="/login" class="auth-link">← Volver al login</router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/store/authStore'
import { supabase } from '@/supabaseClient'

const authStore = useAuthStore()

const paso       = ref<'request' | 'set'>('request')
const email      = ref('')
const newPass    = ref('')
const confirmPass = ref('')
const cargando   = ref(false)
const enviado    = ref(false)
const actualizado = ref(false)
const error      = ref('')

onMounted(() => {
  // Supabase dispara PASSWORD_RECOVERY cuando el usuario llega desde el link del email
  supabase.auth.onAuthStateChange((event) => {
    if (event === 'PASSWORD_RECOVERY') paso.value = 'set'
  })
})

async function sendReset() {
  error.value = ''
  if (!email.value) { error.value = 'Ingresá tu email.'; return }
  cargando.value = true
  try {
    await authStore.sendPasswordReset(email.value)
    enviado.value = true
  } catch (e: any) {
    error.value = e.message
  } finally {
    cargando.value = false
  }
}

async function setPassword() {
  error.value = ''
  if (newPass.value.length < 6) { error.value = 'Mínimo 6 caracteres.'; return }
  if (newPass.value !== confirmPass.value) { error.value = 'Las contraseñas no coinciden.'; return }
  cargando.value = true
  try {
    await authStore.updatePassword(newPass.value)
    actualizado.value = true
  } catch (e: any) {
    error.value = e.message
  } finally {
    cargando.value = false
  }
}
</script>
