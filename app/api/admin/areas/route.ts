import { NextRequest } from 'next/server'
import { successResponse, errorResponse, handleError } from '@/app/middleware/response'
import { requireAdmin } from '@/app/middleware/auth'
import Area from '@/app/models/Area'

// GET /api/admin/areas — sab areas (active + inactive)
export async function GET(req: NextRequest) {
  const { error } = requireAdmin(req)
  if (error) return error
  try {
    const areas = await Area.find().sort({ order: 1, name: 1 })
    return successResponse({ areas })
  } catch (err: any) {
    return handleError(err)
  }
}

// POST /api/admin/areas — naya area add karo
export async function POST(req: NextRequest) {
  const { error } = requireAdmin(req)
  if (error) return error
  try {
    const { name, city, deliveryCharge, isActive, order } = await req.json()

    if (!name?.trim()) return errorResponse('Area name required hai', 400)
    if (deliveryCharge === undefined || Number(deliveryCharge) < 0) {
      return errorResponse('Valid delivery charge dein', 400)
    }

    const exists = await Area.findOne({ name: name.trim() })
    if (exists) return errorResponse('Yeh area pehle se maujood hai', 400)

    const area = await Area.create({
      name: name.trim(),
      city: city?.trim() || 'Karachi',
      deliveryCharge: Number(deliveryCharge),
      isActive: isActive ?? true,
      order: order ?? 0,
    })

    return successResponse({ area, message: 'Area add ho gaya' })
  } catch (err: any) {
    return handleError(err)
  }
}
