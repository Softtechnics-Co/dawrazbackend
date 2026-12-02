import connectDB from '../lib/db'
import User from '../models/User'

async function createAdmin() {
  await connectDB()
  const email    = process.env.ADMIN_EMAIL    
  const password = process.env.ADMIN_PASSWORD 
  

  const existing = await User.findOne({ email })
  if (existing) {
    existing.role = 'admin'
    await existing.save()
    console.log(`✅ User "${email}" ab admin hai`)
  } else {
    await User.create({ name, email, password, role: 'admin' })
    console.log(`✅ Admin bana diya: ${email}`)
  }
  console.log(`Password: ${password}`)
  process.exit(0)
}
createAdmin().catch(err => { console.error(err); process.exit(1) })
