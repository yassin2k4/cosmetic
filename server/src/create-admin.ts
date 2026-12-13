import dotenv from 'dotenv'
dotenv.config({ path: process.env.ENV_FILE || '.env' })
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { Admin } from './models.js'

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
const password = process.env.ADMIN_PASSWORD
if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI before creating an admin.')
if (!email || !password || password.length < 12) throw new Error('Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters.')
await mongoose.connect(process.env.MONGODB_URI)
const existing = await Admin.findOne({ email })
if (existing) {
  console.error('An admin with this email already exists. No changes were made.')
  await mongoose.disconnect()
  process.exitCode = 1
} else {
  await Admin.create({ email, passwordHash: await bcrypt.hash(password, 12) })
  console.log(`Admin account created for ${email}`)
  await mongoose.disconnect()
}
