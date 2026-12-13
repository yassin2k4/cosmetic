const API_URL = import.meta.env.VITE_API_URL ?? ''

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}/api${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...options.headers,
    },
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message ?? 'Something went wrong. Please try again.')
  return data as T
}

export type Service = {
  _id: string
  name: string
  description: string
  category?: string
  duration?: string
  price?: number
  imageUrl?: string
  active: boolean
}

export type PackageItem = {
  _id: string
  name: string
  description: string
  includedServices: string[]
  price?: number
  active: boolean
  promotionalBadge?: string
}

export type Testimonial = {
  _id: string
  name: string
  quote: string
  attribution?: string
  active: boolean
  order: number
}

export type BusinessSettings = {
  businessName: string
  tagline: string
  introduction: string
  about: string
  phone: string
  whatsapp: string
  address: string
  instagram: string
  email: string
  workingHours: string
  workingDays: string[]
  appointmentPolicy: string
}

export const defaultSettings: BusinessSettings = {
  businessName: 'Bourehla Aesthetics & Cosmetics',
  tagline: 'Discover your beauty. Experience excellence.',
  introduction: 'Your destination for beauty, aesthetics and personalized care.',
  about: 'A beauty experience shaped around you. We believe thoughtful care begins with listening, attention to detail and a personal touch.',
  phone: '',
  whatsapp: '',
  address: '',
  instagram: 'https://www.instagram.com/bourehla_aesthetics.cosmetics/',
  email: '',
  workingHours: '',
  workingDays: [],
  appointmentPolicy: 'Appointment requests are reviewed by our team. Your appointment is not confirmed until we contact you.',
}
