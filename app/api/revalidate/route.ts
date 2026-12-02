import { revalidatePath } from 'next/cache'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const { secret } = await req.json().catch(() => ({}))
    
    // Optional secret check
    const REVALIDATE_SECRET = process.env.REVALIDATE_SECRET
    if (REVALIDATE_SECRET && secret !== REVALIDATE_SECRET) {
      return NextResponse.json({ error: 'Invalid secret' }, { status: 401 })
    }

    // Revalidate all important pages
    revalidatePath('/')
    revalidatePath('/categories')
    revalidatePath('/categories/[slug]', 'page')

    return NextResponse.json({ revalidated: true, timestamp: Date.now() })
  } catch (err) {
    return NextResponse.json({ error: 'Revalidation failed' }, { status: 500 })
  }
}

// Also allow GET for easy testing
export async function GET() {
  revalidatePath('/')
  revalidatePath('/categories')
  revalidatePath('/categories/[slug]', 'page')
  return NextResponse.json({ revalidated: true, timestamp: Date.now() })
}
