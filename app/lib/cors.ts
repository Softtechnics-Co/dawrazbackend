import { NextResponse } from 'next/server'

const DEFAULT_ORIGINS = [
  'https://www.dawrazcollection.com',
  'https://dawrazcollection.com',
  'https://dawrazfrontend.vercel.app',
  'http://localhost:3000',
  'http://localhost:3001',
]

// FRONTEND_URL env: ek ya comma-separated multiple origins
const ENV_ORIGINS = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((s) => s.trim().replace(/\/$/, ''))
  .filter(Boolean)

export const ALLOWED_ORIGINS = Array.from(new Set([...DEFAULT_ORIGINS, ...ENV_ORIGINS]))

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
