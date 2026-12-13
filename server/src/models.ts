import mongoose, { Schema } from 'mongoose'

const timestamps = { timestamps: true }

export const Admin = mongoose.model('Admin', new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  passwordHash: { type: String, required: true },
  active: { type: Boolean, default: true },
}, timestamps))

export const ServiceCategory = mongoose.model('ServiceCategory', new Schema({
  name: { type: String, required: true, trim: true, maxlength: 100, unique: true },
  description: { type: String, maxlength: 500, default: '' },
  order: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
}, timestamps))

export const Service = mongoose.model('Service', new Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, maxlength: 2000, default: '' },
  category: { type: String, trim: true, maxlength: 100, default: '' },
  categoryId: { type: Schema.Types.ObjectId, ref: 'ServiceCategory' },
  duration: { type: String, maxlength: 60, default: '' },
  price: { type: Number, min: 0 },
  imageUrl: { type: String, maxlength: 2048, default: '' },
  active: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
}, timestamps).index({ active: 1, order: 1 }))

export const Package = mongoose.model('Package', new Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, maxlength: 2000, default: '' },
  includedServices: { type: [String], default: [] },
  price: { type: Number, min: 0 },
  promotionalBadge: { type: String, maxlength: 80, default: '' },
  active: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
}, timestamps).index({ active: 1, order: 1 }))

export const Appointment = mongoose.model('Appointment', new Schema({
  customerName: { type: String, required: true, trim: true, maxlength: 100 },
  phone: { type: String, required: true, trim: true, maxlength: 30 },
  preferredDate: { type: Date, required: true, index: true },
  preferredTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
  serviceId: { type: Schema.Types.ObjectId, ref: 'Service' },
  serviceName: { type: String, default: '' },
  packageId: { type: Schema.Types.ObjectId, ref: 'Package' },
  packageName: { type: String, default: '' },
  notes: { type: String, maxlength: 1000, default: '' },
  internalNotes: { type: String, maxlength: 1000, default: '' },
  status: { type: String, enum: ['PENDING', 'CONFIRMED', 'REJECTED', 'RESCHEDULED', 'CANCELLED', 'COMPLETED'], default: 'PENDING', index: true },
}, timestamps).index({ status: 1, preferredDate: 1 }))

export const GalleryImage = mongoose.model('GalleryImage', new Schema({
  title: { type: String, required: true, trim: true, maxlength: 150 },
  category: { type: String, required: true, trim: true, maxlength: 80 },
  imageUrl: { type: String, required: true, maxlength: 2048 },
  publicId: { type: String, default: '' },
  altText: { type: String, maxlength: 250, default: '' },
  active: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
}, timestamps).index({ active: 1, order: 1 }))

export const Testimonial = mongoose.model('Testimonial', new Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  quote: { type: String, required: true, trim: true, maxlength: 1000 },
  attribution: { type: String, maxlength: 100, default: '' },
  active: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
}, timestamps).index({ active: 1, order: 1 }))

export const BusinessSettings = mongoose.model('BusinessSettings', new Schema({
  businessName: { type: String, default: 'Bourehla Aesthetics & Cosmetics', maxlength: 120 },
  tagline: { type: String, default: 'Discover your beauty. Experience excellence.', maxlength: 200 },
  introduction: { type: String, default: 'Your destination for beauty, aesthetics and personalized care.', maxlength: 500 },
  about: { type: String, default: 'A beauty experience shaped around you. We believe thoughtful care begins with listening, attention to detail and a personal touch.', maxlength: 3000 },
  phone: { type: String, default: '', maxlength: 30 },
  whatsapp: { type: String, default: '', maxlength: 30 },
  address: { type: String, default: '', maxlength: 300 },
  instagram: { type: String, default: 'https://www.instagram.com/bourehla_aesthetics.cosmetics/', maxlength: 300 },
  email: { type: String, default: '', maxlength: 254 },
  workingHours: { type: String, default: '', maxlength: 1000 },
  workingDays: { type: [String], default: [] },
  appointmentPolicy: { type: String, default: 'Appointment requests are reviewed by our team. Your appointment is not confirmed until we contact you.', maxlength: 1000 },
}, timestamps))

export const ContactMessage = mongoose.model('ContactMessage', new Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
  message: { type: String, required: true, maxlength: 2000 },
  read: { type: Boolean, default: false },
}, timestamps).index({ createdAt: -1 }))
