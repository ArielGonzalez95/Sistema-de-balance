<template>
  <div class="page">

    <h1 class="page-title mb-4"><i class="bi bi-gear me-2" style="color:var(--clr-muted)"></i>Configuración</h1>

    <!-- ── Mi espacio ─────────────────────────────────── -->
    <p class="section-label"><i class="bi bi-house me-1"></i>Mi espacio</p>
    <div class="card mb-3">
      <div class="card-body">
        <div class="mb-3">
          <label class="form-label">Nombre del espacio</label>
          <div class="d-flex gap-2">
            <input type="text" class="form-control" v-model="nombreEspacio" :disabled="!authStore.isAdmin" />
            <button v-if="authStore.isAdmin" class="btn btn-primary" style="white-space:nowrap;"
              @click="renombrar" :disabled="renombrando">
              {{ renombrando ? '...' : 'Guardar' }}
            </button>
          </div>
          <div v-if="!authStore.isAdmin" style="font-size:12px;color:var(--clr-muted);margin-top:4px;">
            Solo el admin puede renombrar el espacio.
          </div>
        </div>

        <!-- Cambiar de espacio -->
        <div v-if="authStore.spaces.length > 1">
          <label class="form-label">Cambiar de espacio</label>
          <select class="form-select" :value="authStore.activeSpaceId"
            @change="authStore.setActiveSpace(($event.target as HTMLSelectElement).value)">
            <option v-for="s in authStore.spaces" :key="s.id" :value="s.id">
              {{ s.nombre }} ({{ s.role }})
            </option>
          </select>
        </div>
      </div>
    </div>

    <!-- ── Miembros ────────────────────────────────────── -->
    <p class="section-label"><i class="bi bi-people me-1"></i>Miembros</p>
    <div class="card mb-3">
      <div class="card-body" style="padding:8px 14px!important">
        <div v-if="cargandoMiembros" style="font-size:13px;color:var(--clr-muted);padding:8px 0;">Cargando...</div>
        <div v-else-if="miembros.length === 0" style="font-size:13px;color:var(--clr-muted);padding:8px 0;text-align:center;">
          <i class="bi bi-people me-1"></i>No existen miembros activos que comparten este tablero.
        </div>
        <div v-for="m in miembros" :key="m.user_id"
          class="d-flex justify-content-between align-items-center py-2"
          style="border-bottom:1px solid var(--clr-border);">
          <div>
            <div style="font-size:14px;font-weight:600;color:var(--clr-text)">{{ m.profiles?.email || m.user_id }}</div>
            <div style="font-size:11px;color:var(--clr-muted);">{{ m.role === 'admin' ? '👑 Admin' : '👤 Miembro' }}</div>
          </div>
          <button
            v-if="authStore.isAdmin && m.user_id !== authStore.user?.id"
            class="btn btn-icon btn-outline-danger"
            @click="eliminarMiembro(m.user_id)">
            <i class="bi bi-trash" style="font-size:12px;"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- ── Invitar ─────────────────────────────────────── -->
    <p class="section-label" v-if="authStore.isAdmin">
      <i class="bi bi-person-plus me-1"></i>Invitar persona
    </p>
    <div class="card mb-3" v-if="authStore.isAdmin">
      <div class="card-body">
        <p style="font-size:13px;color:var(--clr-muted);margin-bottom:12px;">
          Si la persona ya tiene cuenta se agrega al instante. Si no, verá la invitación cuando se registre.
        </p>
        <div class="d-flex gap-2 mb-2">
          <input type="email" class="form-control" v-model="emailInvitar"
            placeholder="email@ejemplo.com" @keyup.enter="invitar" />
          <button class="btn btn-primary" style="white-space:nowrap;" @click="invitar" :disabled="invitando">
            <span v-if="invitando" class="spinner-border spinner-border-sm"></span>
            <span v-else><i class="bi bi-send"></i></span>
          </button>
        </div>
        <div v-if="invOk" style="font-size:13px;color:var(--clr-income);">
          <i class="bi bi-check-circle me-1"></i>{{ invOk }}
        </div>
        <div v-if="invError" style="font-size:13px;color:var(--clr-expense);">
          <i class="bi bi-exclamation-circle me-1"></i>{{ invError }}
        </div>

        <!-- Pendientes -->
        <div v-if="pendientes.length > 0" class="mt-3">
          <div style="font-size:12px;font-weight:600;color:var(--clr-muted);margin-bottom:6px;">PENDIENTES DE ACEPTAR</div>
          <div v-for="p in pendientes" :key="p.id"
            class="d-flex justify-content-between align-items-center py-2"
            style="border-top:1px solid var(--clr-border);">
            <span style="font-size:13px;color:var(--clr-muted);">{{ p.email }}</span>
            <button class="btn btn-sm btn-outline-danger" style="font-size:11px;border-radius:8px;"
              @click="cancelarInvitacion(p.id)">Cancelar</button>
          </div>
        </div>
      </div>
    </div>

    <!-- ── Face ID / Huella ───────────────────────────── -->
    <p class="section-label" v-if="passkeyDisponible"><i class="bi bi-fingerprint me-1"></i>Acceso biométrico</p>
    <div class="card mb-3" v-if="passkeyDisponible">
      <div class="card-body">
        <p style="font-size:13px;color:var(--clr-muted);margin-bottom:12px;">
          <template v-if="tienePasskey">
            Tenés Face ID / huella activado en este dispositivo. Podés quitarlo si ya no lo querés usar.
          </template>
          <template v-else>
            Activá Face ID o tu huella dactilar para ingresar sin contraseña desde este dispositivo.
          </template>
        </p>
        <button v-if="!tienePasskey" class="btn btn-primary w-100" style="border-radius:10px;" @click="activarPasskey" :disabled="registrandoPasskey">
          <span v-if="registrandoPasskey" class="spinner-border spinner-border-sm me-2"></span>
          <i v-else class="bi bi-fingerprint me-2"></i>
          {{ registrandoPasskey ? 'Activando...' : 'Activar Face ID / huella' }}
        </button>
        <button v-else class="btn btn-outline-danger w-100" style="border-radius:10px;" @click="quitarPasskey" :disabled="quitandoPasskey">
          <span v-if="quitandoPasskey" class="spinner-border spinner-border-sm me-2"></span>
          <i v-else class="bi bi-fingerprint me-2"></i>
          {{ quitandoPasskey ? 'Quitando...' : 'Quitar llave de acceso' }}
        </button>
      </div>
    </div>

    <!-- ── Cotización dólar ────────────────────────────── -->
    <p class="section-label"><i class="bi bi-currency-dollar me-1"></i>Cotización dólar</p>
    <div class="card mb-3">
      <div class="card-body">
        <div v-if="dolar" class="d-flex justify-content-between">
          <div>
            <div style="font-size:13px;font-weight:700;color:var(--clr-text)">Dólar Blue</div>
            <div style="font-size:12px;color:var(--clr-muted)">{{ formatFecha(dolar.fechaActualizacion) }}</div>
          </div>
          <div class="text-end">
            <div style="font-size:13px;color:var(--clr-muted)">Compra: <strong style="color:var(--clr-text)">${{ dolar.compra }}</strong></div>
            <div style="font-size:13px;color:var(--clr-muted)">Venta: <strong style="color:var(--clr-income)">${{ dolar.venta }}</strong></div>
          </div>
        </div>
        <div v-else style="font-size:13px;color:var(--clr-muted)">
          {{ cargandoDolar ? 'Cargando...' : 'No se pudo cargar.' }}
        </div>
        <button class="btn btn-sm btn-outline-secondary mt-2 w-100" style="border-radius:8px;" @click="cargarDolar">
          <i class="bi bi-arrow-clockwise me-1"></i>Actualizar
        </button>
      </div>
    </div>

    <!-- ── Exportar ───────────────────────────────────── -->
    <p class="section-label"><i class="bi bi-file-earmark-excel me-1"></i>Datos</p>
    <div class="card mb-3">
      <div class="card-body">
        <p style="font-size:13px;color:var(--clr-muted);margin-bottom:12px;">
          Exportá toda la información en un archivo Excel con una hoja por sección.
        </p>
        <button class="btn btn-primary w-100 mb-2" @click="exportar" :disabled="exportando">
          <i class="bi bi-download me-2"></i>
          {{ exportando ? 'Generando...' : 'Exportar todo a Excel' }}
        </button>
        <div v-if="exportOk" style="font-size:13px;color:var(--clr-income);text-align:center;">
          <i class="bi bi-check-circle me-1"></i>Archivo descargado
        </div>
        <div v-if="exportError" style="font-size:13px;color:var(--clr-expense);text-align:center;">{{ exportError }}</div>
      </div>
    </div>

    <!-- ── Resumen tablas ─────────────────────────────── -->
    <p class="section-label">Resumen de datos</p>
    <div class="card mb-3">
      <div class="card-body" style="padding:8px 14px!important;">
        <div v-for="t in resumenTablas" :key="t.label"
          class="d-flex justify-content-between py-2"
          style="border-bottom:1px solid var(--clr-border);">
          <span style="font-size:13px;color:var(--clr-text)">{{ t.label }}</span>
          <span style="font-size:13px;font-weight:700;color:var(--clr-primary)">{{ t.cantidad }} registros</span>
        </div>
      </div>
    </div>

    <!-- ── Cerrar sesión ──────────────────────────────── -->
    <button class="btn btn-outline-danger w-100 mb-3" style="border-radius:var(--radius-sm);" @click="showLogoutModal = true">
      <i class="bi bi-box-arrow-right me-2"></i>Cerrar sesión
    </button>

    <!-- Modal confirmación logout -->
    <div class="overlay-bg modal-center" v-if="showLogoutModal" @click.self="showLogoutModal = false">
      <div class="bottom-sheet" style="text-align:center;">
        <div style="font-size:32px;margin-bottom:8px;">👋</div>
        <p class="fw-bold mb-1" style="font-size:17px;">¿Cerrar sesión?</p>
        <p style="font-size:13px;color:var(--clr-muted);margin-bottom:20px;">
          Vas a salir de tu cuenta de Manguitos.
        </p>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary flex-fill" style="border-radius:10px;" @click="showLogoutModal = false">
            Cancelar
          </button>
          <button class="btn btn-danger flex-fill" style="border-radius:10px;" @click="logout">
            <i class="bi bi-box-arrow-right me-1"></i>Sí, cerrar sesión
          </button>
        </div>
      </div>
    </div>

    <NavbarMobile />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { passkeySupported, registerPasskey, deletePasskey } from '@/services/passkeyService'
import { useRouter } from 'vue-router'
import NavbarMobile from '@/components/NavbarMobile.vue'
import { exportarTodo } from '@/services/excelService'
import { getDolarBlue, type Cotizacion } from '@/services/dolarService'
import { select } from '@/services/dataService'
import { useAuthStore } from '@/store/authStore'
import { supabase } from '@/supabaseClient'
import { useToast, mensajeAmigable } from '@/composables/useToast'

const toast = useToast()

const authStore = useAuthStore()
const router = useRouter()

// ── Espacio ────────────────────────────────────────────────────────────────
const nombreEspacio = ref(authStore.activeSpace?.nombre ?? '')
const renombrando = ref(false)

async function renombrar() {
  if (!nombreEspacio.value.trim()) return
  renombrando.value = true
  try { await authStore.renameSpace(nombreEspacio.value.trim()); toast.success('Espacio renombrado.') }
  catch (e: any) { toast.error(mensajeAmigable(e)) }
  finally { renombrando.value = false }
}

// ── Miembros ───────────────────────────────────────────────────────────────
const miembros = ref<any[]>([])
const cargandoMiembros = ref(false)

async function cargarMiembros() {
  if (!authStore.activeSpaceId) return
  cargandoMiembros.value = true
  try {
    const { data } = await supabase
      .from('space_members')
      .select('user_id, role, profiles(email)')
      .eq('space_id', authStore.activeSpaceId)
    miembros.value = data ?? []
  } catch (e) { console.error(e) }
  finally { cargandoMiembros.value = false }
}

async function eliminarMiembro(userId: string) {
  if (!confirm('¿Eliminar este miembro del espacio?')) return
  await supabase.from('space_members')
    .delete()
    .eq('space_id', authStore.activeSpaceId)
    .eq('user_id', userId)
  await cargarMiembros()
}

// ── Invitaciones ───────────────────────────────────────────────────────────
const emailInvitar = ref('')
const invitando = ref(false)
const invOk = ref('')
const invError = ref('')
const pendientes = ref<any[]>([])

async function cargarPendientes() {
  if (!authStore.activeSpaceId) return
  const { data } = await supabase
    .from('space_invitations')
    .select('id, email')
    .eq('space_id', authStore.activeSpaceId)
    .eq('accepted', false)
  pendientes.value = data ?? []
}

async function invitar() {
  invOk.value = ''
  invError.value = ''
  const email = emailInvitar.value.trim().toLowerCase()
  if (!email) { invError.value = 'Ingresá un email.'; return }

  invitando.value = true
  try {
    // Crear invitación
    const { error: invErr } = await supabase
      .from('space_invitations')
      .upsert({ space_id: authStore.activeSpaceId, email, invited_by: authStore.user.id }, { onConflict: 'space_id,email' })
    if (invErr) throw new Error(invErr.message)

    // Si el usuario ya existe, agregarlo directamente
    const { data: profile } = await supabase
      .from('profiles').select('id').eq('email', email).maybeSingle()

    if (profile) {
      await supabase.from('space_members').upsert(
        { space_id: authStore.activeSpaceId, user_id: profile.id, role: 'member' },
        { onConflict: 'space_id,user_id' }
      )
      await supabase.from('space_invitations').update({ accepted: true })
        .eq('space_id', authStore.activeSpaceId).eq('email', email)
      invOk.value = `${email} fue agregado al espacio.`
      await cargarMiembros()
    } else {
      invOk.value = `Invitación enviada a ${email}. Se unirá cuando se registre.`
    }

    emailInvitar.value = ''
    await cargarPendientes()
  } catch (e: any) {
    invError.value = e.message.includes('unique') ? 'Este email ya fue invitado.' : e.message
  } finally {
    invitando.value = false
  }
}

async function cancelarInvitacion(id: string) {
  await supabase.from('space_invitations').delete().eq('id', id)
  await cargarPendientes()
}

// ── Dólar ──────────────────────────────────────────────────────────────────
const dolar = ref<Cotizacion | null>(null)
const cargandoDolar = ref(true)

async function cargarDolar() {
  cargandoDolar.value = true
  try { dolar.value = await getDolarBlue() }
  catch { dolar.value = null }
  finally { cargandoDolar.value = false }
}

// ── Exportar ───────────────────────────────────────────────────────────────
const exportando = ref(false)
const exportOk = ref(false)
const exportError = ref('')

async function exportar() {
  exportando.value = true; exportOk.value = false; exportError.value = ''
  try { await exportarTodo(); exportOk.value = true; setTimeout(() => exportOk.value = false, 4000) }
  catch (e: any) { exportError.value = e.message }
  finally { exportando.value = false }
}

// ── Resumen tablas ─────────────────────────────────────────────────────────
const resumenTablas = ref<{ label: string; cantidad: number }[]>([])

async function cargarResumen() {
  const tablas = [
    { label: 'Ingresos',       tabla: 'ingresos' },
    { label: 'Gastos diarios', tabla: 'gastos_diarios' },
    { label: 'Gastos fijos',   tabla: 'gastos_fijos' },
    { label: 'Tarjetas',       tabla: 'tarjetas' },
    { label: 'Gastos tarjeta', tabla: 'gastos_tarjeta' },
    { label: 'Presupuestos',   tabla: 'presupuestos' },
    { label: 'Ahorros',        tabla: 'ahorros' },
  ]
  resumenTablas.value = await Promise.all(tablas.map(async ({ label, tabla }) => {
    try { return { label, cantidad: (await select(tabla))?.length ?? 0 } }
    catch { return { label, cantidad: 0 } }
  }))
}

// ── Passkey ─────────────────────────────────────────────────────────────────
const passkeyDisponible = ref(false)
const tienePasskey = ref(false)
const registrandoPasskey = ref(false)
const quitandoPasskey = ref(false)

async function activarPasskey() {
  registrandoPasskey.value = true
  try {
    await registerPasskey()
    tienePasskey.value = true
    authStore.hasPasskeys = true
    toast.success('¡Llave de acceso activada! Ya podés ingresar con Face ID / huella.')
  } catch (e: any) {
    if (e.name === 'NotAllowedError') toast.warning('Activación cancelada.')
    else toast.error(mensajeAmigable(e))
  } finally {
    registrandoPasskey.value = false
  }
}

async function quitarPasskey() {
  quitandoPasskey.value = true
  try {
    await deletePasskey()
    tienePasskey.value = false
    authStore.hasPasskeys = false
    authStore.biometricVerified = true  // no pedir biometría si la acaba de quitar
    toast.success('Llave de acceso eliminada.')
  } catch (e: any) {
    toast.error(mensajeAmigable(e))
  } finally {
    quitandoPasskey.value = false
  }
}

// ── Auth ───────────────────────────────────────────────────────────────────
const showLogoutModal = ref(false)

async function logout() {
  showLogoutModal.value = false
  await authStore.logout()
  router.push('/login')
}

function formatFecha(f: string) {
  return new Date(f).toLocaleString('es-AR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}

onMounted(async () => {
  nombreEspacio.value = authStore.activeSpace?.nombre ?? ''
  passkeyDisponible.value = await passkeySupported()
  tienePasskey.value = authStore.hasPasskeys
  await Promise.all([cargarMiembros(), cargarPendientes(), cargarDolar(), cargarResumen()])
})
</script>
