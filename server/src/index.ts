import dotenv from 'dotenv'
dotenv.config({ path: process.env.ENV_FILE || '.env' })
import express, { type NextFunction, type Request, type Response } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import rateLimit from 'express-rate-limit'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import mongoose, { Types } from 'mongoose'
import { v2 as cloudinary } from 'cloudinary'
import multer from 'multer'
import { z } from 'zod'
import { Admin, Appointment, BusinessSettings, ContactMessage, GalleryImage, Package, Service, ServiceCategory, Testimonial } from './models.js'

const app = express()
const port = Number(process.env.PORT || 4000)
const secret = process.env.JWT_SECRET || ''
const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173'
const isProduction = process.env.NODE_ENV === 'production'

if (secret.length < 32) throw new Error('JWT_SECRET must be at least 32 characters.')
if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required.')

app.set('trust proxy', 1)
app.use(helmet())
app.use(cors({ origin: clientOrigin, credentials: true }))
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())
app.use('/api/public', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false }))
app.use('/api/admin/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: true, legacyHeaders: false }))
cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET, secure: true })

type AuthRequest = Request & { adminId?: string }
const asyncRoute = (fn: (req: AuthRequest, res: Response) => Promise<unknown>) => (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(fn(req as AuthRequest, res)).catch(next)
}
const settingsDefaults = {
  businessName: 'Bourehla Aesthetics & Cosmetics',
  tagline: 'Discover your beauty. Experience excellence.',
  introduction: 'Your destination for beauty, aesthetics and personalized care.',
  about: 'A beauty experience shaped around you. We believe thoughtful care begins with listening, attention to detail and a personal touch.',
  phone: '', whatsapp: '', address: '', instagram: 'https://www.instagram.com/bourehla_aesthetics.cosmetics/',
  email: '', workingHours: '', workingDays: [],
  appointmentPolicy: 'Appointment requests are reviewed by our team. Your appointment is not confirmed until we contact you.',
}
const recordSchema = z.object({
  name: z.string().trim().min(1).max(150).optional(),
  description: z.string().max(2000).optional(),
  category: z.string().max(100).optional(),
  categoryId: z.string().optional(),
  duration: z.string().max(60).optional(),
  price: z.number().min(0).optional().nullable(),
  imageUrl: z.string().max(2048).optional(),
  active: z.boolean().optional(),
  order: z.number().int().optional(),
  includedServices: z.array(z.string().max(150)).max(30).optional(),
  promotionalBadge: z.string().max(80).optional(),
  title: z.string().max(150).optional(),
  altText: z.string().max(250).optional(),
  quote: z.string().max(1000).optional(),
  attribution: z.string().max(100).optional(),
  read: z.boolean().optional(),
}).strict()
const settingsSchema = z.object({
  businessName: z.string().trim().min(1).max(120),
  tagline: z.string().max(200),
  introduction: z.string().max(500),
  about: z.string().max(3000),
  phone: z.string().max(30),
  whatsapp: z.string().max(30),
  address: z.string().max(300),
  instagram: z.string().max(300).refine(value => !value || value.startsWith('https://'), 'Instagram URL must use HTTPS.'),
  email: z.string().max(254).refine(value => !value || z.string().email().safeParse(value).success, 'Enter a valid email address.'),
  workingHours: z.string().max(1000),
  workingDays: z.array(z.string().trim().min(1).max(30)).max(7),
  appointmentPolicy: z.string().max(1000),
})

function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.get('origin') !== clientOrigin) return res.status(403).json({ message: 'This request origin is not allowed.' })
  const token = req.cookies?.bourehla_session
  if (!token) return res.status(401).json({ message: 'Please sign in to continue.' })
  try {
    const payload = jwt.verify(token, secret, { issuer: 'bourehla-api', audience: 'bourehla-admin' }) as jwt.JwtPayload
    if (typeof payload.sub !== 'string') throw new Error('Invalid session.')
    req.adminId = payload.sub
    next()
  } catch {
    res.clearCookie('bourehla_session', cookieOptions())
    return res.status(401).json({ message: 'Your session has expired. Please sign in again.' })
  }
}
function requireTrustedOrigin(req: Request, res: Response, next: NextFunction) {
  if (req.get('origin') !== clientOrigin) return res.status(403).json({ message: 'This request origin is not allowed.' })
  next()
}
function cookieOptions() {
  return { httpOnly: true, secure: isProduction, sameSite: (isProduction ? 'none' : 'lax') as 'none' | 'lax', path: '/', maxAge: 7 * 24 * 60 * 60 * 1000 }
}
function requireObjectId(value: string) { return Types.ObjectId.isValid(value) }
function routeId(value: string | string[]) { return Array.isArray(value) ? value[0] || '' : value }
function parseOrThrow<T>(schema: z.ZodType<T>, input: unknown): T {
  const parsed = schema.safeParse(input)
  if (!parsed.success) throw Object.assign(new Error(parsed.error.issues[0]?.message || 'Invalid input.'), { status: 400 })
  return parsed.data
}
function parseCatalogRecord(input: unknown) {
  const data = parseOrThrow(recordSchema, input)
  if (data.imageUrl && !data.imageUrl.startsWith('https://')) throw Object.assign(new Error('Image URLs must use HTTPS.'), { status: 400 })
  return data
}

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }))
app.get('/api/content/settings', asyncRoute(async (_req, res) => {
  const settings = await BusinessSettings.findOne().lean()
  res.json(settings ? { ...settingsDefaults, ...settings } : settingsDefaults)
}))
app.get('/api/content/services', asyncRoute(async (_req, res) => res.json(await Service.find({ active: true }).sort({ order: 1, createdAt: -1 }).lean())))
app.get('/api/content/packages', asyncRoute(async (_req, res) => res.json(await Package.find({ active: true }).sort({ order: 1, createdAt: -1 }).lean())))
app.get('/api/content/gallery', asyncRoute(async (_req, res) => res.json(await GalleryImage.find({ active: true }).sort({ order: 1, createdAt: -1 }).lean())))
app.get('/api/content/testimonials', asyncRoute(async (_req, res) => res.json(await Testimonial.find({ active: true }).sort({ order: 1, createdAt: -1 }).lean())))

const appointmentInput = z.object({
  customerName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(5).max(30),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => !Number.isNaN(Date.parse(value)) && value >= new Date().toISOString().slice(0, 10), 'Choose a valid future date.'),
  serviceId: z.string().min(1),
  preferredTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Choose a valid preferred time.'),
  packageId: z.string().optional(),
  notes: z.string().max(1000).optional(),
})
app.post('/api/public/appointments', asyncRoute(async (req, res) => {
  const input = parseOrThrow(appointmentInput, req.body)
  const settings = await BusinessSettings.findOne().select('workingDays').lean()
  if (settings?.workingDays.length) {
    const requestedDay = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${input.preferredDate}T00:00:00Z`))
    if (!settings.workingDays.some(day => day.toLowerCase() === requestedDay.toLowerCase())) {
      return res.status(400).json({ message: `Appointments are available on: ${settings.workingDays.join(', ')}.` })
    }
  }
  if (input.serviceId && !requireObjectId(input.serviceId)) return res.status(400).json({ message: 'The selected service is invalid.' })
  if (input.packageId && !requireObjectId(input.packageId)) return res.status(400).json({ message: 'The selected package is invalid.' })
  const [service, packageItem] = await Promise.all([
    input.serviceId ? Service.findOne({ _id: input.serviceId, active: true }) : null,
    input.packageId ? Package.findOne({ _id: input.packageId, active: true }) : null,
  ])
  if (input.serviceId && !service) return res.status(400).json({ message: 'That service is no longer available. Please refresh and try again.' })
  if (input.packageId && !packageItem) return res.status(400).json({ message: 'That package is no longer available. Please refresh and try again.' })
  const appointment = await Appointment.create({
    customerName: input.customerName, phone: input.phone, preferredDate: new Date(input.preferredDate), preferredTime: input.preferredTime,
    serviceId: service?._id, serviceName: service?.name || '', packageId: packageItem?._id, packageName: packageItem?.name || '',
    notes: input.notes || '', status: 'PENDING',
  })
  res.status(201).json(appointment)
}))
app.post('/api/public/contact', asyncRoute(async (req, res) => {
  const input = parseOrThrow(z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().max(254),
    message: z.string().trim().min(2).max(2000),
  }).strict(), req.body)
  await ContactMessage.create(input)
  res.status(201).json({ message: 'Your message has been received.' })
}))

app.post('/api/admin/auth/login', requireTrustedOrigin, asyncRoute(async (req, res) => {
  const input = parseOrThrow(z.object({ email: z.string().email().max(254), password: z.string().min(1).max(200) }).strict(), req.body)
  const admin = await Admin.findOne({ email: input.email.toLowerCase(), active: true })
  if (!admin || !(await bcrypt.compare(input.password, admin.passwordHash))) return res.status(401).json({ message: 'Email or password is incorrect.' })
  const token = jwt.sign({}, secret, { subject: admin.id, expiresIn: '7d', issuer: 'bourehla-api', audience: 'bourehla-admin' })
  res.cookie('bourehla_session', token, cookieOptions()).json({ email: admin.email })
}))
app.post('/api/admin/auth/logout', requireTrustedOrigin, (_req, res) => { res.clearCookie('bourehla_session', cookieOptions()); res.json({ message: 'Signed out.' }) })
app.patch('/api/admin/auth/password', requireAuth, asyncRoute(async (req, res) => {
  const input = parseOrThrow(z.object({
    currentPassword: z.string().min(1).max(200),
    newPassword: z.string().min(12).max(200),
    confirmPassword: z.string().min(12).max(200),
  }).strict(), req.body)
  if (input.newPassword !== input.confirmPassword) return res.status(400).json({ message: 'New password and confirmation do not match.' })
  const admin = await Admin.findOne({ _id: req.adminId, active: true })
  if (!admin || !(await bcrypt.compare(input.currentPassword, admin.passwordHash))) return res.status(400).json({ message: 'Current password is incorrect.' })
  admin.passwordHash = await bcrypt.hash(input.newPassword, 12)
  await admin.save()
  res.json({ message: 'Password updated.' })
}))
app.get('/api/admin/auth/me', requireAuth, asyncRoute(async (req, res) => {
  const admin = await Admin.findOne({ _id: req.adminId, active: true }).select('email')
  if (!admin) return res.status(401).json({ message: 'Admin account is unavailable.' })
  res.json({ email: admin.email })
}))

app.use('/api/admin', requireAuth)
app.get('/api/admin/appointments', asyncRoute(async (_req, res) => res.json(await Appointment.find().sort({ preferredDate: 1, createdAt: -1 }).limit(500).lean())))
app.patch('/api/admin/appointments/:id', asyncRoute(async (req, res) => {
  const id = routeId(req.params.id)
  if (!requireObjectId(id)) return res.status(400).json({ message: 'Invalid appointment.' })
  const patch = parseOrThrow(z.object({
    status: z.enum(['PENDING', 'CONFIRMED', 'REJECTED', 'RESCHEDULED', 'CANCELLED', 'COMPLETED']).optional(),
    preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    preferredTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
    internalNotes: z.string().max(1000).optional(),
  }).strict(), req.body)
  const update: Record<string, unknown> = { ...patch }
  if (patch.preferredDate) {
    const parsedDate = new Date(patch.preferredDate)
    if (Number.isNaN(parsedDate.getTime()) || patch.preferredDate < new Date().toISOString().slice(0, 10)) return res.status(400).json({ message: 'Choose a valid future appointment date.' })
    update.preferredDate = parsedDate
  }
  const appointment = await Appointment.findByIdAndUpdate(id, update, { new: true, runValidators: true })
  if (!appointment) return res.status(404).json({ message: 'Appointment not found.' })
  res.json(appointment)
}))
app.get('/api/admin/services', asyncRoute(async (_req, res) => res.json(await Service.find().sort({ order: 1, createdAt: -1 }).lean())))
app.post('/api/admin/services', asyncRoute(async (req, res) => res.status(201).json(await Service.create(parseCatalogRecord(req.body)))))
app.patch('/api/admin/services/:id', asyncRoute(async (req, res) => updateRecord(Service, routeId(req.params.id), req.body, res)))
app.delete('/api/admin/services/:id', asyncRoute(async (req, res) => deleteRecord(Service, routeId(req.params.id), res)))
app.get('/api/admin/categories', asyncRoute(async (_req, res) => res.json(await ServiceCategory.find().sort({ order: 1 }).lean())))
app.post('/api/admin/categories', asyncRoute(async (req, res) => {
  const input = parseOrThrow(z.object({ name: z.string().trim().min(1).max(100), description: z.string().max(500).optional(), active: z.boolean().optional(), order: z.number().int().optional() }).strict(), req.body)
  res.status(201).json(await ServiceCategory.create(input))
}))
app.patch('/api/admin/categories/:id', asyncRoute(async (req, res) => updateRecord(ServiceCategory, routeId(req.params.id), req.body, res)))
app.delete('/api/admin/categories/:id', asyncRoute(async (req, res) => deleteRecord(ServiceCategory, routeId(req.params.id), res)))
app.get('/api/admin/packages', asyncRoute(async (_req, res) => res.json(await Package.find().sort({ order: 1, createdAt: -1 }).lean())))
app.post('/api/admin/packages', asyncRoute(async (req, res) => res.status(201).json(await Package.create(parseCatalogRecord(req.body)))))
app.patch('/api/admin/packages/:id', asyncRoute(async (req, res) => updateRecord(Package, routeId(req.params.id), req.body, res)))
app.delete('/api/admin/packages/:id', asyncRoute(async (req, res) => deleteRecord(Package, routeId(req.params.id), res)))
app.get('/api/admin/gallery', asyncRoute(async (_req, res) => res.json(await GalleryImage.find().sort({ order: 1, createdAt: -1 }).lean())))
app.post('/api/admin/gallery', asyncRoute(async (req, res) => {
  const input = parseOrThrow(z.object({ title: z.string().trim().min(1).max(150), category: z.string().trim().min(1).max(80), imageUrl: z.string().url().max(2048), altText: z.string().max(250).optional(), active: z.boolean().optional(), order: z.number().int().optional(), publicId: z.string().max(300).optional() }).strict(), req.body)
  res.status(201).json(await GalleryImage.create(input))
}))
app.patch('/api/admin/gallery/:id', asyncRoute(async (req, res) => updateRecord(GalleryImage, routeId(req.params.id), req.body, res)))
app.delete('/api/admin/gallery/:id', asyncRoute(async (req, res) => {
  const id = routeId(req.params.id)
  if (!requireObjectId(id)) return res.status(400).json({ message: 'Invalid gallery image.' })
  const image = await GalleryImage.findById(id)
  if (!image) return res.status(404).json({ message: 'Gallery image not found.' })
  await image.deleteOne()
  if (image.publicId && process.env.CLOUDINARY_CLOUD_NAME) await cloudinary.uploader.destroy(image.publicId)
  return res.status(204).end()
}))
app.get('/api/admin/testimonials', asyncRoute(async (_req, res) => res.json(await Testimonial.find().sort({ order: 1 }).lean())))
app.post('/api/admin/testimonials', asyncRoute(async (req, res) => res.status(201).json(await Testimonial.create(parseOrThrow(recordSchema, req.body)))))
app.patch('/api/admin/testimonials/:id', asyncRoute(async (req, res) => updateRecord(Testimonial, routeId(req.params.id), req.body, res)))
app.delete('/api/admin/testimonials/:id', asyncRoute(async (req, res) => deleteRecord(Testimonial, routeId(req.params.id), res)))
app.get('/api/admin/messages', asyncRoute(async (_req, res) => res.json(await ContactMessage.find().sort({ createdAt: -1 }).limit(500).lean())))
app.patch('/api/admin/messages/:id', asyncRoute(async (req, res) => updateRecord(ContactMessage, routeId(req.params.id), req.body, res)))
app.get('/api/admin/settings', asyncRoute(async (_req, res) => {
  const settings = await BusinessSettings.findOne().lean()
  res.json(settings ? { ...settingsDefaults, ...settings } : settingsDefaults)
}))
app.put('/api/admin/settings', asyncRoute(async (req, res) => {
  const settings = parseOrThrow(settingsSchema, req.body)
  const updated = await BusinessSettings.findOneAndUpdate({}, settings, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true })
  res.json(updated)
}))

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024, files: 1 }, fileFilter: (_req, file, callback) => {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) return callback(new Error('Only JPEG, PNG and WebP images are allowed.'))
  callback(null, true)
} })
app.post('/api/admin/media', upload.single('image'), asyncRoute(async (req, res) => {
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) return res.status(503).json({ message: 'Image uploads are not configured. Add Cloudinary credentials to the server environment.' })
  if (!req.file) return res.status(400).json({ message: 'Choose an image to upload.' })
  const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder: 'bourehla', resource_type: 'image' }, (error, uploaded) => {
      if (error || !uploaded) return reject(error || new Error('Cloudinary returned no image.'))
      resolve({ secure_url: uploaded.secure_url, public_id: uploaded.public_id })
    })
    stream.end(req.file!.buffer)
  })
  res.status(201).json({ imageUrl: result.secure_url, publicId: result.public_id })
}))

async function updateRecord(model: mongoose.Model<unknown>, id: string, input: unknown, res: Response) {
  if (!requireObjectId(id)) return res.status(400).json({ message: 'Invalid record.' })
  const data = parseCatalogRecord(input)
  const updated = await model.findByIdAndUpdate(id, data, { new: true, runValidators: true })
  if (!updated) return res.status(404).json({ message: 'Record not found.' })
  return res.json(updated)
}
async function deleteRecord(model: mongoose.Model<unknown>, id: string, res: Response) {
  if (!requireObjectId(id)) return res.status(400).json({ message: 'Invalid record.' })
  const deleted = await model.findByIdAndDelete(id)
  if (!deleted) return res.status(404).json({ message: 'Record not found.' })
  return res.status(204).end()
}

app.use((err: Error & { status?: number; code?: number }, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof z.ZodError) return res.status(400).json({ message: err.issues[0]?.message || 'Invalid input.' })
  if (err instanceof mongoose.Error.ValidationError) return res.status(400).json({ message: Object.values(err.errors)[0]?.message || 'Invalid data.' })
  if (err instanceof mongoose.Error.CastError) return res.status(400).json({ message: 'Invalid data format.' })
  if (err.message.includes('Only JPEG')) return res.status(400).json({ message: err.message })
  if (err.code === 11000) return res.status(409).json({ message: 'This item already exists.' })
  console.error(err)
  res.status(err.status || 500).json({ message: err.status ? err.message : 'The server could not complete your request.' })
})

await mongoose.connect(process.env.MONGODB_URI)
app.listen(port, '0.0.0.0', () => console.log(`Bourehla API listening on ${port}`))
