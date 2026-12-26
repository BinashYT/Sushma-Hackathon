import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'

/**
 * Refreshes the Supabase auth session and persists any updated cookies.
 * Keep auth redirects in proxy.js or add them here after getClaims().
 */
export async function updateSession(request) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))

          supabaseResponse = NextResponse.next({ request })

          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )

          Object.entries(headers).forEach(([key, value]) =>
            supabaseResponse.headers.set(key, value)
          )
        },
      },
    }
  )

  // Do not run code between creating the client and getClaims().
  // getClaims() verifies the JWT and refreshes the session when needed.
  await supabase.auth.getClaims()

  return supabaseResponse
}
