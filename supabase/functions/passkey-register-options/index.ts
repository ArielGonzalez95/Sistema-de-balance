import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function toBase64url(buf: Uint8Array): string {
  let str = ''
  for (let i = 0; i < buf.length; i++) str += String.fromCharCode(buf[i])
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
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

    const challenge = toBase64url(crypto.getRandomValues(new Uint8Array(32)))

    await adminSupabase.from('passkey_challenges').delete()
      .eq('user_id', user.id).eq('type', 'registration')

    await adminSupabase.from('passkey_challenges').insert({
      challenge, user_id: user.id, type: 'registration',
    })

    const options = {
      challenge,
      rp: { name: 'Manguitos', id: 'manguitos-app.vercel.app' },
      user: {
        id: toBase64url(new TextEncoder().encode(user.id)),
        name: user.email,
        displayName: user.email,
      },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
      authenticatorSelection: { residentKey: 'preferred', userVerification: 'preferred' },
      timeout: 60000,
      attestation: 'none',
      excludeCredentials: (existing || []).map(p => ({ id: p.credential_id, type: 'public-key' })),
    }

    return new Response(JSON.stringify(options), {
      headers: { ...CORS, 'Content-Type': 'application/json' }
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500, headers: { ...CORS, 'Content-Type': 'application/json' }
    })
  }
})
