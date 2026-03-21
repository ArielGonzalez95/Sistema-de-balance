import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import { verifyAuthenticationResponse } from "npm:@simplewebauthn/server@9"

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })

  try {
    const adminSupabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const body = await req.json()
    const origin = 'https://manguitos-app.vercel.app'
    const rpID = 'manguitos-app.vercel.app'

    const { data: passkey } = await adminSupabase
      .from('passkeys')
      .select('*')
      .eq('credential_id', body.id)
      .single()

    if (!passkey) throw new Error('Credencial no encontrada')

    const { data: challengeData } = await adminSupabase
      .from('passkey_challenges')
      .select('*')
      .eq('type', 'authentication')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (!challengeData) throw new Error('Challenge no encontrado')

    const publicKeyBytes = Uint8Array.from(atob(passkey.public_key), c => c.charCodeAt(0))

    const verification = await verifyAuthenticationResponse({
      response: body,
      expectedChallenge: challengeData.challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      credential: {
        id: passkey.credential_id,
        publicKey: publicKeyBytes,
        counter: passkey.counter,
      },
    })

    if (!verification.verified) throw new Error('Verificación fallida')

    await adminSupabase.from('passkeys')
      .update({ counter: verification.authenticationInfo.newCounter })
      .eq('id', passkey.id)

    await adminSupabase.from('passkey_challenges')
      .delete()
      .eq('id', challengeData.id)

    const { data: sessionData, error: sessionError } = await adminSupabase.auth.admin.createSession({
      user_id: passkey.user_id,
    })

    if (sessionError) throw sessionError

    return new Response(JSON.stringify({ verified: true, session: sessionData.session }), {
      headers: { ...CORS, 'Content-Type': 'application/json' }
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { ...CORS, 'Content-Type': 'application/json' }
    })
  }
})
