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
    const adminSupabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const { email } = await req.json().catch(() => ({}))

    let allowCredentials: { id: string; type: 'public-key' }[] = []
    let userId: string | null = null

    if (email) {
      const { data: profile } = await adminSupabase
        .from('profiles').select('id').eq('email', email.toLowerCase()).single()

      if (profile) {
        userId = profile.id
        const { data: passkeys } = await adminSupabase
          .from('passkeys').select('credential_id').eq('user_id', profile.id)

        allowCredentials = (passkeys || []).map(p => ({
          id: p.credential_id, type: 'public-key' as const,
        }))
      }
    }

    const challenge = toBase64url(crypto.getRandomValues(new Uint8Array(32)))

    await adminSupabase.from('passkey_challenges').insert({
      challenge, user_id: userId, type: 'authentication',
    })

    const options = {
      challenge,
      rpId: 'manguitos-app.vercel.app',
      allowCredentials,
      userVerification: 'preferred',
      timeout: 60000,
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
