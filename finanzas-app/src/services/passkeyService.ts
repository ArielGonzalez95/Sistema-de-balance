import { startRegistration, startAuthentication } from '@simplewebauthn/browser'
import { supabase } from '@/supabaseClient'
import { useAuthStore } from '@/store/authStore'

const FN = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`
const ANON = import.meta.env.VITE_SUPABASE_ANON_KEY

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
    headers: {
      'Authorization': `Bearer ${session.access_token}`,
      'apikey': ANON,
    },
  })
  let optData: any = {}
  try { optData = await optRes.json() } catch {}
  if (!optRes.ok) throw new Error(optData.error || `HTTP ${optRes.status}`)

  const credential = await startRegistration({ optionsJSON: optData })

  const verRes = await fetch(`${FN}/passkey-register-verify`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${session.access_token}`,
      'apikey': ANON,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credential),
  })
  let verData: any = {}
  try { verData = await verRes.json() } catch {}
  if (!verRes.ok) throw new Error(verData.error || `HTTP ${verRes.status}`)
}

export async function loginWithPasskey(email: string): Promise<void> {
  const optRes = await fetch(`${FN}/passkey-auth-options`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'apikey': ANON },
    body: JSON.stringify({ email }),
  })
  let optData: any = {}
  try { optData = await optRes.json() } catch {}
  if (!optRes.ok) throw new Error(optData.error || `HTTP ${optRes.status}`)

  const assertion = await startAuthentication({ optionsJSON: optData })

  const verRes = await fetch(`${FN}/passkey-auth-verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'apikey': ANON },
    body: JSON.stringify(assertion),
  })
  let verData: any = {}
  try { verData = await verRes.json() } catch {}
  if (!verRes.ok) throw new Error(verData.error || `HTTP ${verRes.status}`)

  await supabase.auth.setSession(verData.session)
  const authStore = useAuthStore()
  await authStore.init()
  authStore.biometricVerified = true
}

export async function deletePasskey(): Promise<void> {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) throw new Error('No hay sesión activa')
  const { error } = await supabase
    .from('passkeys')
    .delete()
    .eq('user_id', session.user.id)
  if (error) throw new Error(error.message)
}
