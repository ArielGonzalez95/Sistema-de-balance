import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import { generateRegistrationOptions } from "npm:@simplewebauthn/server@9"

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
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

    const { data: existing } = await adminSupabase
      .from('passkeys')
      .select('credential_id')
      .eq('user_id', user.id)

    const rpID = 'manguitos-app.vercel.app'

    const options = await generateRegistrationOptions({
      rpName: 'Manguitos',
      rpID,
      userID: new TextEncoder().encode(user.id),
      userName: user.email!,
      userDisplayName: user.email!,
      excludeCredentials: (existing || []).map(p => ({
        id: p.credential_id,
        type: 'public-key' as const,
      })),
      authenticatorSelection: {
        residentKey: 'preferred',
        userVerification: 'preferred',
      },
    })

    await adminSupabase.from('passkey_challenges')
      .delete()
      .eq('user_id', user.id)
      .eq('type', 'registration')

    await adminSupabase.from('passkey_challenges').insert({
      challenge: options.challenge,
      user_id: user.id,
      type: 'registration',
    })

    return new Response(JSON.stringify(options), {
      headers: { ...CORS, 'Content-Type': 'application/json' }
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { ...CORS, 'Content-Type': 'application/json' }
    })
  }
})
