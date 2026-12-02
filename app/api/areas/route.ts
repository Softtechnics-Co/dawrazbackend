import { successResponse, handleError } from '@/app/middleware/response'
import Area from '@/app/models/Area'

// GET /api/areas — public, sirf active areas
export async function GET() {
  try {
    const areas = await Area.find({ isActive: true })
      .sort({ order: 1, name: 1 })
      .select('name city deliveryCharge isActive order')
    return successResponse({ areas })
  } catch (err: any) {
    return handleError(err)
  }
}
