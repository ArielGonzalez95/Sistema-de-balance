import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import { decodeSync } from "npm:cbor-x@1"

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function fromBase64url(str: string): Uint8Array {
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/')
  return Uint8Array.from(atob(b64), c => c.charCodeAt(0))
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

    const body = await req.json()

    // Verify challenge
    const { data: challengeData } = await adminSupabase
      .from('passkey_challenges').select('challenge')
      .eq('user_id', user.id).eq('type', 'registration')
      .order('created_at', { ascending: false }).limit(1).single()

    if (!challengeData) throw new Error('Challenge no encontrado')

    const clientData = JSON.parse(new TextDecoder().decode(fromBase64url(body.response.clientDataJSON)))
    if (clientData.challenge !== challengeData.challenge) throw new Error('Challenge inválido')

    // Parse attestationObject (CBOR) to extract authData
    const attObj = decodeSync(fromBase64url(body.response.attestationObject))
    const authData: Uint8Array = attObj.authData

    // Parse authData: 32(rpIdHash) + 1(flags) + 4(counter) + attestedCredData
    let offset = 37
    offset += 16 // aaguid
    const credIdLen = new DataView(authData.buffer, authData.byteOffset).getUint16(offset, false)
    offset += 2
    offset += credIdLen // skip credentialId (we use body.id instead)

    // Extract COSE public key
    const coseKey = decodeSync(authData.slice(offset))
    const x = toBase64url(coseKey[-2])
    const y = toBase64url(coseKey[-3])

    await adminSupabase.from('passkeys').insert({
      user_id: user.id,
      credential_id: body.id,
      public_key: JSON.stringify({ x, y }),
      counter: new DataView(authData.buffer, authData.byteOffset + 33).getUint32(0, false),
      device_type: 'platform',
    })

    await adminSupabase.from('passkey_challenges').delete()
      .eq('user_id', user.id).eq('type', 'registration')

    return new Response(JSON.stringify({ verified: true }), {
      headers: { ...CORS, 'Content-Type': 'application/json' }
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500, headers: { ...CORS, 'Content-Type': 'application/json' }
    })
  }
})
