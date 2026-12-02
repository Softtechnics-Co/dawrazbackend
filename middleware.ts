import { NextRequest, NextResponse } from 'next/server'
import { corsHeaders, ALLOWED_ORIGINS } from '@/app/lib/cors'

export function middleware(req: NextRequest) {
  const origin = req.headers.get('origin')

  if (req.method === 'OPTIONS') {
    return new NextResponse(null, { status: 204, headers: corsHeaders(origin) })
  }

  const response = NextResponse.next()
  const headers = corsHeaders(origin)
  Object.entries(headers).forEach(([key, value]) => {
    response.headers.set(key, value)
  })

  return response
}

export const config = {
  matcher: '/api/:path*',
}