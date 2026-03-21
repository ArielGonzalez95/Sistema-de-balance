import { startRegistration, startAuthentication } from '@simplewebauthn/browser'
import { supabase } from '@/supabaseClient'
import { useAuthStore } from '@/store/authStore'

const FN = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`

export async function passkeySupported(): Promise<boolean> {
  return !!(
    window.PublicKeyCredential &&
    await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
  )
}

export async function registerPasskey(): Promise<void> {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) throw new Error('No hay sesión activa')

  const optRes = await fetch(`${FN}/passkey-register-options`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${session.access_token}` },
  })
  const optData = await optRes.json()
  if (!optRes.ok) throw new Error(optData.error || 'Error al obtener opciones')

  const credential = await startRegistration({ optionsJSON: optData })

  const verRes = await fetch(`${FN}/passkey-register-verify`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${session.access_token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credential),
  })
  const verData = await verRes.json()
  if (!verRes.ok) throw new Error(verData.error || 'Error al verificar')
}

export async function loginWithPasskey(email: string): Promise<void> {
  const optRes = await fetch(`${FN}/passkey-auth-options`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  })
  const optData = await optRes.json()
  if (!optRes.ok) throw new Error(optData.error || 'Error al obtener opciones')

  const assertion = await startAuthentication({ optionsJSON: optData })

  const verRes = await fetch(`${FN}/passkey-auth-verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(assertion),
  })
  const verData = await verRes.json()
  if (!verRes.ok) throw new Error(verData.error || 'Error al verificar')

  await supabase.auth.setSession(verData.session)
  const authStore = useAuthStore()
  await authStore.init()
}
