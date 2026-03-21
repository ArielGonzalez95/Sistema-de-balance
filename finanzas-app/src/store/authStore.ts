import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabase } from '@/supabaseClient'

export interface Space {
  id: string
  nombre: string
  role: 'admin' | 'member'
}

export const useAuthStore = defineStore('auth', () => {
  const user        = ref<any>(null)
  const spaces      = ref<Space[]>([])
  const activeSpaceId = ref<string | null>(localStorage.getItem('activeSpaceId'))
  const pendingInvitations = ref<any[]>([])
  const biometricVerified = ref(false)  // in-memory: se resetea en cada recarga
  const hasPasskeys = ref(false)

  const isAuthenticated = computed(() => !!user.value)
  const activeSpace     = computed(() => spaces.value.find(s => s.id === activeSpaceId.value) ?? null)
  const isAdmin         = computed(() => activeSpace.value?.role === 'admin')

  async function loadPasskeyStatus() {
    if (!user.value) { hasPasskeys.value = false; return }
    const { count } = await supabase
      .from('passkeys')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.value.id)
    hasPasskeys.value = (count ?? 0) > 0
  }

  // ── Init (llamar antes de montar la app) ──────────────────────────────────
  async function init() {
    const { data: { session } } = await supabase.auth.getSession()
    if (session?.user) {
      user.value = session.user
      await Promise.all([loadSpaces(), checkPendingInvitations(), loadPasskeyStatus()])
    }

    supabase.auth.onAuthStateChange(async (_event, session) => {
      user.value = session?.user ?? null
      if (session?.user) {
        await Promise.all([loadSpaces(), checkPendingInvitations(), loadPasskeyStatus()])
      } else {
        spaces.value = []
        pendingInvitations.value = []
        activeSpaceId.value = null
        localStorage.removeItem('activeSpaceId')
        hasPasskeys.value = false
        biometricVerified.value = false
      }
    })
  }

  // ── Espacios ──────────────────────────────────────────────────────────────
  async function loadSpaces() {
    if (!user.value) return
    const { data, error } = await supabase
      .from('space_members')
      .select('role, spaces(id, nombre)')
      .eq('user_id', user.value.id)

    if (error) { console.error('Error cargando espacios:', error); return }

    spaces.value = (data ?? []).map((m: any) => ({
      id:     m.spaces.id,
      nombre: m.spaces.nombre,
      role:   m.role,
    }))

    // Si el trigger falló al registrarse, crear perfil+espacio desde el frontend
    if (spaces.value.length === 0) {
      await crearEspacioInicial()
      return loadSpaces()
    }

    if (!activeSpaceId.value || !spaces.value.find(s => s.id === activeSpaceId.value)) {
      if (spaces.value.length > 0) setActiveSpace(spaces.value[0].id)
    }
  }

  async function crearEspacioInicial() {
    if (!user.value) return
    try {
      // Crear perfil si no existe
      await supabase.from('profiles').upsert({
        id:     user.value.id,
        email:  user.value.email,
        nombre: user.value.email?.split('@')[0] ?? 'usuario',
      }, { onConflict: 'id' })

      // Crear espacio personal
      const { data: space } = await supabase
        .from('spaces')
        .insert({ nombre: 'Mi tablero', owner_id: user.value.id })
        .select('id')
        .single()

      if (space) {
        await supabase.from('space_members').insert({
          space_id: space.id,
          user_id:  user.value.id,
          role:     'admin',
        })
      }
    } catch (e) {
      console.error('Error creando espacio inicial:', e)
    }
  }

  function setActiveSpace(id: string) {
    activeSpaceId.value = id
    localStorage.setItem('activeSpaceId', id)
  }

  async function renameSpace(nombre: string) {
    if (!activeSpaceId.value) return
    const { error } = await supabase.from('spaces').update({ nombre }).eq('id', activeSpaceId.value)
    if (error) throw new Error(error.message)
    await loadSpaces()
  }

  // ── Invitaciones ──────────────────────────────────────────────────────────
  async function checkPendingInvitations() {
    if (!user.value?.email) return
    const { data } = await supabase
      .from('space_invitations')
      .select('id, space_id, spaces(nombre)')
      .eq('email', user.value.email.toLowerCase())
      .eq('accepted', false)
    pendingInvitations.value = data ?? []
  }

  async function acceptInvitation(invId: string, spaceId: string) {
    await supabase.from('space_members').upsert(
      { space_id: spaceId, user_id: user.value.id, role: 'member' },
      { onConflict: 'space_id,user_id' }
    )
    await supabase.from('space_invitations').update({ accepted: true }).eq('id', invId)
    await loadSpaces()
    await checkPendingInvitations()
  }

  async function declineInvitation(invId: string) {
    await supabase.from('space_invitations').delete().eq('id', invId)
    await checkPendingInvitations()
  }

  // ── Auth ──────────────────────────────────────────────────────────────────
  async function login(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw new Error(error.message)
    biometricVerified.value = true  // contraseña = identidad verificada
  }

  async function register(email: string, password: string) {
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) throw new Error(error.message)
    return data
  }

  async function logout() {
    await supabase.auth.signOut()
  }

  async function sendPasswordReset(email: string) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    if (error) throw new Error(error.message)
  }

  async function updatePassword(password: string) {
    const { error } = await supabase.auth.updateUser({ password })
    if (error) throw new Error(error.message)
  }

  return {
    user, spaces, activeSpaceId, activeSpace, isAdmin,
    isAuthenticated, pendingInvitations, biometricVerified, hasPasskeys,
    init, login, register, logout,
    sendPasswordReset, updatePassword,
    setActiveSpace, renameSpace, loadSpaces,
    acceptInvitation, declineInvitation, checkPendingInvitations,
    loadPasskeyStatus,
  }
})
