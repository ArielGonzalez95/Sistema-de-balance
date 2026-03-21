import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import { verifyRegistrationResponse } from "npm:@simplewebauthn/server@9"

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function uint8ToBase64(arr: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < arr.length; i++) binary += String.fromCharCode(arr[i])
  return btoa(binary)
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return new Response('Unauthorized', { status: 401, headers: CORS })

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    )

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return new Response('Unauthorized', { status: 401, headers: CORS })

    const adminSupabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const body = await req.json()
    const origin = 'https://manguitos-app.vercel.app'
    const rpID = 'manguitos-app.vercel.app'

    const { data: challengeData } = await adminSupabase
      .from('passkey_challenges')
      .select('challenge')
      .eq('user_id', user.id)
      .eq('type', 'registration')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (!challengeData) throw new Error('Challenge no encontrado')

    const verification = await verifyRegistrationResponse({
      response: body,
      expectedChallenge: challengeData.challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
    })

    if (!verification.verified || !verification.registrationInfo) {
      throw new Error('Verificación fallida')
    }

    const { credential } = verification.registrationInfo

    await adminSupabase.from('passkeys').insert({
      user_id: user.id,
      credential_id: credential.id,
      public_key: uint8ToBase64(credential.publicKey),
      counter: credential.counter,
      device_type: verification.registrationInfo.credentialDeviceType,
    })

    await adminSupabase.from('passkey_challenges')
      .delete()
      .eq('user_id', user.id)
      .eq('type', 'registration')

    return new Response(JSON.stringify({ verified: true }), {
      headers: { ...CORS, 'Content-Type': 'application/json' }
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { ...CORS, 'Content-Type': 'application/json' }
    })
  }
})
