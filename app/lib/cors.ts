import { NextResponse } from 'next/server'

export const ALLOWED_ORIGINS = [
  'https://dawrazfrontend.vercel.app',
  'https://www.dawrazcollection.com',
  'https://dawrazcollection.com',
]

export function corsHeaders(origin?: string | null) {
  const allowOrigin = origin && ALLOWED_ORIGINS.includes(origin)
    ? origin
    : ALLOWED_ORIGINS[0]

  return {
    'Access-Control-Allow-Origin':      allowOrigin,
    'Access-Control-Allow-Methods':     'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers':     'Content-Type, Authorization',
    'Access-Control-Allow-Credentials': 'true',
    'Vary':                             'Origin',
  }
}

export function handleOptions(origin?: string | null) {
  return new NextResponse(null, { status: 204, headers: corsHeaders(origin) })
}