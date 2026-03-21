import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function fromBase64url(str: string): Uint8Array {
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/')
  return Uint8Array.from(atob(b64), c => c.charCodeAt(0))
}

// Convert DER-encoded ECDSA signature to raw r||s (64 bytes) for Web Crypto
function derToRaw(der: Uint8Array): Uint8Array {
  let pos = 2 // skip 0x30 + seq length
  pos++ // skip 0x02 (integer tag)
  let rLen = der[pos++]
  if (der[pos] === 0x00) { pos++; rLen-- } // skip leading zero
  const r = der.slice(pos, pos + rLen); pos += rLen
  pos++ // skip 0x02
  let sLen = der[pos++]
  if (der[pos] === 0x00) { pos++; sLen-- }
  const s = der.slice(pos, pos + sLen)

  const out = new Uint8Array(64)
  out.set(r, 32 - r.length)
  out.set(s, 64 - s.length)
  return out
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })

  try {
    const adminSupabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const body = await req.json()

    // Get passkey
    const { data: passkey } = await adminSupabase
      .from('passkeys').select('*').eq('credential_id', body.id).single()
    if (!passkey) throw new Error('Credencial no encontrada')

    // Get challenge
    const { data: challengeData } = await adminSupabase
      .from('passkey_challenges').select('*').eq('type', 'authentication')
      .order('created_at', { ascending: false }).limit(1).single()
    if (!challengeData) throw new Error('Challenge no encontrado')

    // Verify clientDataJSON
    const clientData = JSON.parse(new TextDecoder().decode(fromBase64url(body.response.clientDataJSON)))
    if (clientData.challenge !== challengeData.challenge) throw new Error('Challenge inválido')

    // Verify signature using Web Crypto
    const { x, y } = JSON.parse(passkey.public_key)

    const cryptoKey = await crypto.subtle.importKey(
      'jwk',
      { kty: 'EC', crv: 'P-256', x, y, ext: true },
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['verify']
    )

    const authData = fromBase64url(body.response.authenticatorData)
    const clientDataHash = await crypto.subtle.digest('SHA-256', fromBase64url(body.response.clientDataJSON))
    const signedData = new Uint8Array([...authData, ...new Uint8Array(clientDataHash)])
    const signature = derToRaw(fromBase64url(body.response.signature))

    const valid = await crypto.subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' },
      cryptoKey,
      signature,
      signedData
    )

    if (!valid) throw new Error('Firma inválida')

    // Update counter
    const newCounter = new DataView(authData.buffer, authData.byteOffset + 33).getUint32(0, false)
    await adminSupabase.from('passkeys').update({ counter: newCounter }).eq('id', passkey.id)
    await adminSupabase.from('passkey_challenges').delete().eq('id', challengeData.id)

    // Get user email
    const { data: { user: authUser } } = await adminSupabase.auth.admin.getUserById(passkey.user_id)
    if (!authUser?.email) throw new Error('Usuario no encontrado')

    // Generate magic link server-side (no email sent)
    const { data: linkData, error: linkError } = await adminSupabase.auth.admin.generateLink({
      type: 'magiclink',
      email: authUser.email,
    })
    if (linkError) throw new Error(linkError.message)

    // Exchange token for session
    const { data: sessionData, error: sessionError } = await adminSupabase.auth.verifyOtp({
      token_hash: linkData.properties.hashed_token,
      type: 'magiclink',
    })
    if (sessionError) throw new Error(sessionError.message)

    return new Response(JSON.stringify({ verified: true, session: sessionData.session }), {
      headers: { ...CORS, 'Content-Type': 'application/json' }
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500, headers: { ...CORS, 'Content-Type': 'application/json' }
    })
  }
})
