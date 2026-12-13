import { useEffect, useState, type FormEvent, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react'
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown, ArrowRight, ArrowUpRight, CalendarDays, Check, Clock3, Menu, MessageCircle, Plus, Sparkles, X } from 'lucide-react'
import { api, defaultSettings, type BusinessSettings, type PackageItem, type Service, type Testimonial } from './api'

type Appointment = { _id: string; customerName: string; phone: string; preferredDate: string; preferredTime: string; serviceName: string; packageName?: string; notes?: string; status: string; internalNotes?: string }
type GalleryImage = { _id: string; title: string; category: string; imageUrl: string; publicId?: string; active: boolean; order: number }

function useContent() {
  const [settings, setSettings] = useState(defaultSettings)
  const [services, setServices] = useState<Service[]>([])
  const [packages, setPackages] = useState<PackageItem[]>([])
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [gallery, setGallery] = useState<GalleryImage[]>([])
  useEffect(() => {
    Promise.all([
      api<BusinessSettings>('/content/settings').then(setSettings).catch(() => undefined),
      api<Service[]>('/content/services').then(setServices).catch(() => undefined),
      api<PackageItem[]>('/content/packages').then(setPackages).catch(() => undefined),
      api<Testimonial[]>('/content/testimonials').then(setTestimonials).catch(() => undefined),
      api<GalleryImage[]>('/content/gallery').then(setGallery).catch(() => undefined),
    ])
  }, [])
  return { settings, setSettings, services, setServices, packages, setPackages, testimonials, setTestimonials, gallery, setGallery }
}

function Brand() {
  return <Link to="/" className="brand" aria-label="Aesthetics & Cosmetics home">
    <span className="brand-name">AESTHETICS<small>BEAUTY & PERSONALIZED CARE</small></span>
  </Link>
}

function Header() {
  const [open, setOpen] = useState(false)
  const links = [['About', '/about'], ['Services', '/services'], ['Packages', '/packages'], ['Gallery', '/gallery'], ['Contact', '/contact']]
  return <header className="site-header">
    <div className="nav-wrap">
      <Brand />
      <nav className={`nav-links ${open ? 'nav-open' : ''}`}>
        {links.map(([label, path]) => <NavLink key={path} to={path} onClick={() => setOpen(false)}>{label}</NavLink>)}
      </nav>
      <Link to="/book" className="button button-dark nav-cta">Request an appointment <ArrowUpRight size={15} /></Link>
      <button className="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    </div>
  </header>
}

function Footer({ settings }: { settings: BusinessSettings }) {
  return <footer className="footer">
    <div className="footer-top">
      <div><Brand /><p className="footer-copy">{settings.introduction}</p></div>
      <div className="footer-links"><span className="eyebrow">Explore</span><Link to="/services">Services</Link><Link to="/packages">Packages</Link><Link to="/about">Our story</Link><Link to="/contact">Contact</Link></div>
      <div className="footer-links"><span className="eyebrow">Say hello</span>{settings.phone && <a href={`tel:${settings.phone}`}>{settings.phone}</a>}{settings.email && <a href={`mailto:${settings.email}`}>{settings.email}</a>}{settings.address && <span>{settings.address}</span>}</div>
      <div className="footer-note"><span className="eyebrow">Appointments</span><p>Every visit begins with a personal request. Our team will be in touch to confirm your preferred time.</p><Link to="/book" className="text-link">Make a request <ArrowRight size={15} /></Link></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} Aesthetics & Cosmetics. All rights reserved.</span><span>Beauty, with intention.</span><Link to="/admin/login">Owner access</Link></div>
  </footer>
}

function WhatsApp({ settings }: { settings: BusinessSettings }) {
  if (!settings.whatsapp) return null
  const number = settings.whatsapp.replace(/\D/g, '')
  return <a className="whatsapp-float" href={`https://wa.me/${number}`} target="_blank" rel="noreferrer" aria-label="Chat with us on WhatsApp"><MessageCircle size={20} /></a>
}

function PageIntro({ label, title, description }: { label: string; title: ReactNode; description: string }) {
  return <section className="page-intro"><span className="eyebrow">{label}</span><h1>{title}</h1><p>{description}</p></section>
}

function ImagePlaceholder({ title, className = '', src, alt }: { title: string; className?: string; src?: string; alt?: string }) {
  if (src) return <img className={`${className} local-image`} src={src} alt={alt || title} loading="lazy" />
  return <div className={`image-placeholder ${className}`} aria-label={`Image space: ${title}`}><div className="placeholder-ring" /><Sparkles size={18} strokeWidth={1} /><span>{title}</span></div>
}

function ReactivePortrait() {
  function react(event: ReactMouseEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2
    event.currentTarget.style.setProperty('--face-x', `${x * 9}px`)
    event.currentTarget.style.setProperty('--face-y', `${y * 7}px`)
    event.currentTarget.style.setProperty('--face-rotate', `${x * 2}deg`)
  }

  function reset(event: ReactMouseEvent<HTMLDivElement>) {
    event.currentTarget.style.setProperty('--face-x', '0px')
    event.currentTarget.style.setProperty('--face-y', '0px')
    event.currentTarget.style.setProperty('--face-rotate', '0deg')
  }

  return <div className="reactive-portrait" onMouseMove={react} onMouseLeave={reset}>
    <div className="portrait-glow" />
    <img src="/images/face-reactive.png" alt="Portrait representing the personal beauty experience" />
    <span className="portrait-caption">Personal care, thoughtfully considered</span>
  </div>
}

function Home({ settings, services, packages, testimonials, gallery }: ReturnType<typeof useContent>) {
  const featured = services.filter(item => item.active).slice(0, 3)
  const featuredPackage = packages.find(item => item.active)
  return <main>
    <section className="hero">
      <div className="hero-copy"><span className="eyebrow"><span className="gold-dot" /> A more personal kind of beauty</span><h1>Discover your beauty.<br /><em>Experience</em> excellence.</h1><p>{settings.introduction}</p><div className="hero-actions"><Link to="/services" className="button button-dark">Explore our services <ArrowRight size={16} /></Link><Link to="/book" className="button button-outline">Request an appointment</Link></div><div className="hero-foot"><span>Thoughtful care, tailored to you</span><span className="hero-line" /></div></div>
      <div className="hero-visual"><ImagePlaceholder title="Your approved brand photography" src="/images/hero.jpg" alt="Beauty and skin care treatment" className="hero-image" /><div className="hero-image-tag"><span>01</span><span>Beauty, thoughtfully considered</span></div><div className="hero-orbit" /></div>
      <a href="#discover" className="scroll-cue"><ArrowDown size={14} /> SCROLL TO DISCOVER</a>
    </section>
    <section className="intro-band" id="discover"><span className="eyebrow">The studio experience</span><p>Considered care. A softer pace.<br /><em>A moment that is entirely yours.</em></p><Link to="/about" className="text-link">Get to know us <ArrowRight size={15} /></Link></section>
    <section className="section services-preview"><SectionHeading label="A considered approach" title="Care that feels like you." text="Explore the services available and find the right place to begin." action="Discover services" to="/services" /><div className="service-grid">{featured.length ? featured.map((item, index) => <ServiceCard key={item._id} item={item} index={index} />) : <EmptyCard title="Our service menu is being prepared" text="The team is adding verified treatment details. Check back soon or get in touch with a question." />}</div></section>
    <section className="package-feature"><div className="package-feature-copy"><span className="eyebrow">Made for your moment</span><h2>{featuredPackage ? <>{featuredPackage.name}<br /><em>at the studio.</em></> : <>A little more<br /><em>of what you love.</em></>}</h2><p>{featuredPackage?.description || 'Thoughtful combinations, created with you in mind. Explore the packages currently available.'}</p><Link to={featuredPackage ? `/book?package=${encodeURIComponent(featuredPackage._id)}` : '/packages'} className="button button-outline">{featuredPackage ? 'Request this package' : 'Explore packages'} <ArrowRight size={15} /></Link></div><ImagePlaceholder title="Approved package photography" src="/images/package.jpg" alt="Beauty treatment package" className="package-image" /></section>
    <section className="section about-preview"><div className="about-image-wrap"><ImagePlaceholder title="An approved studio photo" src="/images/studio.jpg" alt="Calm beauty studio interior" className="about-image" /><span className="image-caption">A space for care, calm and confidence</span></div><div className="about-copy"><span className="eyebrow">Beauty with intention</span><h2>Because feeling good<br />is <em>personal.</em></h2><p>{settings.about}</p><Link to="/about" className="text-link">More about the studio <ArrowRight size={15} /></Link><div className="about-stamp"><span>CARE</span><span>·</span><span>CRAFT</span><span>·</span><span>YOU</span></div></div></section>
    <section className="section gallery-preview"><SectionHeading label="A glimpse of our world" title="Beauty in every detail." text="A visual journal of our work and space. Images will appear here once approved by the business." action="Visit the gallery" to="/gallery" /><div className="gallery-strip">{gallery.filter(item => item.active).slice(0, 3).map((item, index) => <div className="gallery-tile" key={item._id}><img src={item.imageUrl} alt={item.title} loading="lazy" /><span>0{index + 1} — {item.category}</span></div>)}{gallery.filter(item => item.active).length === 0 && <>{[{src:'/images/gallery-1.jpg',title:'Studio care'}, {src:'/images/gallery-2.jpg',title:'Beauty treatment'}, {src:'/images/gallery-3.jpg',title:'Personalized care'}].map((item,index)=><div className="gallery-tile" key={item.src}><img src={item.src} alt={item.title} loading="lazy" /><span>0{index+1} — {item.title}</span></div>)}</>}</div></section>
    <section className="quote-band"><span className="eyebrow">Kind words</span>{testimonials.filter(item => item.active).length ? <><p>“{testimonials.find(item => item.active)?.quote}”</p><span className="quote-note">{testimonials.find(item => item.active)?.attribution || testimonials.find(item => item.active)?.name}</span></> : <><p>Your experience,<br /><em>in your own words.</em></p><span className="quote-note">Customer stories will appear here once approved.</span></>}</section>
    <Callout />
  </main>
}

function SectionHeading({ label, title, text, action, to }: { label: string; title: string; text: string; action: string; to: string }) {
  return <div className="section-heading"><div><span className="eyebrow">{label}</span><h2>{title}</h2><p>{text}</p></div><Link to={to} className="text-link">{action} <ArrowRight size={15} /></Link></div>
}

function EmptyCard({ title, text }: { title: string; text: string }) { return <div className="empty-card"><Sparkles size={20} strokeWidth={1} /><h3>{title}</h3><p>{text}</p><Link to="/contact" className="text-link">Ask us a question <ArrowRight size={15} /></Link></div> }

function ServiceCard({ item, index }: { item: Service; index: number }) {
  return <Link to={`/book?service=${encodeURIComponent(item._id)}`} className="service-card"><div className="service-photo">{item.imageUrl ? <img src={item.imageUrl} alt={item.name} loading="lazy" /> : <ImagePlaceholder title="Service image coming soon" src={`/images/service-${(index % 3) + 1}.jpg`} alt={item.name} />}<span className="service-number">0{index + 1}</span><span className="service-arrow"><ArrowUpRight size={17} /></span></div><div className="service-card-meta"><h3>{item.name}</h3><span>{item.duration || 'Personal consultation'}</span></div><p>{item.description}</p></Link>
}

function About({ settings }: { settings: BusinessSettings }) {
  return <main><PageIntro label="Our story" title={<>Beauty should feel<br /><em>like coming home.</em></>} description="A thoughtful approach to beauty, shaped by the belief that the best care begins with you." /><section className="section about-page"><div><span className="eyebrow">A little about us</span><h2>Welcome to<br /><em>the studio.</em></h2><p>{settings.about}</p><p>{settings.introduction}</p></div><ReactivePortrait /></section><section className="values-band"><span className="eyebrow">What matters to us</span><div className="values-grid"><article><span>01</span><h3>Personal care</h3><p>Every person is different. We take the time to understand what matters to you.</p></article><article><span>02</span><h3>Thoughtful quality</h3><p>Our focus is on care, attention to detail and a considered experience at every visit.</p></article><article><span>03</span><h3>Trust, always</h3><p>Clear communication and your comfort are part of every conversation.</p></article></div></section><Callout /></main>
}

function Services({ services }: { services: Service[] }) {
  const active = services.filter(item => item.active)
  return <main><PageIntro label="Our services" title={<>Care, curated<br /><em>around you.</em></>} description="Explore the services available. Ask us about anything you don't see here." /><section className="section catalogue">{active.length ? <div className="service-grid">{active.map((item, index) => <ServiceCard key={item._id} item={item} index={index} />)}</div> : <EmptyCard title="Our service menu is coming soon" text="We’re preparing the verified service list. In the meantime, reach out and our team will be happy to help." />}</section><Callout /></main>
}

function Packages({ packages }: { packages: PackageItem[] }) {
  const active = packages.filter(item => item.active)
  return <main><PageIntro label="Packages & offers" title={<>A little more<br /><em>of what you love.</em></>} description="Discover the packages and offers currently available. All details are confirmed personally by our team." /><section className="section package-list">{active.length ? <div className="package-grid">{active.map((item, index) => <article className="package-card" key={item._id}><span className="eyebrow">{item.promotionalBadge || `A thoughtful pairing · 0${index + 1}`}</span><h2>{item.name}</h2><p>{item.description}</p>{item.includedServices.length > 0 && <ul>{item.includedServices.map(service => <li key={service}><Check size={14} />{service}</li>)}</ul>}<div className="package-price">{item.price != null ? `$${item.price}` : 'Details on request'}</div><Link to={`/book?package=${encodeURIComponent(item._id)}`} className="button button-dark">Request this package <ArrowRight size={15} /></Link></article>)}</div> : <EmptyCard title="Packages are being curated" text="There are no active packages to display just yet. Check back soon or contact us for current availability." />}</section><Callout /></main>
}

function Gallery({ gallery }: { gallery: GalleryImage[] }) {
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState<GalleryImage | null>(null)
  const images = gallery.filter(image => image.active)
  const filtered = filter === 'All' ? images : images.filter(image => image.category === filter)
  const previewImages = [
    { _id: 'preview-1', title: 'Studio care', category: 'Studio', imageUrl: '/images/gallery-1.jpg', active: true, order: 1 },
    { _id: 'preview-2', title: 'Beauty treatment', category: 'Treatments', imageUrl: '/images/gallery-2.jpg', active: true, order: 2 },
    { _id: 'preview-3', title: 'Personalized care', category: 'Care', imageUrl: '/images/gallery-3.jpg', active: true, order: 3 },
  ]
  const displayImages = filtered.length ? filtered : previewImages
  const displayCategories = ['All', ...new Set(displayImages.map(image => image.category))]
  return <main><PageIntro label="The gallery" title={<>A glimpse of<br /><em>our world.</em></>} description="Our visual journal will grow as the team shares approved images of the space, products and work." /><section className="section gallery-page"><div className="filter-row">{displayCategories.map(category => <button key={category} className={`filter-chip ${filter === category ? 'active' : ''}`} onClick={() => setFilter(category)}>{category}</button>)}</div><div className="gallery-grid">{displayImages.filter(image => filter === 'All' || image.category === filter).map(image => <button className="gallery-item" key={image._id} onClick={() => setSelected(image)}><img src={image.imageUrl} alt={image.title} loading="lazy" /><span>{image.title} <ArrowUpRight size={14} /></span></button>)}</div></section><AnimatePresence>{selected && <motion.div className="lightbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelected(null)}><button aria-label="Close image"><X /></button><img src={selected.imageUrl} alt={selected.title} onClick={event => event.stopPropagation()} /><p>{selected.title}</p></motion.div>}</AnimatePresence></main>
}

function Contact({ settings }: { settings: BusinessSettings }) {
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const form = new FormData(event.currentTarget)
    try { await api('/public/contact', { method: 'POST', body: JSON.stringify(Object.fromEntries(form)) }); setSent(true) }
    catch (err) { setError(err instanceof Error ? err.message : 'Unable to send your message. Please try again.') }
  }
  return <main><PageIntro label="Get in touch" title={<>We’d love to<br /><em>hear from you.</em></>} description="Questions, a little guidance, or just saying hello — we're here for the conversation." /><section className="section contact-layout"><div className="contact-details"><span className="eyebrow">Come say hello</span><h2>Let’s make<br /><em>something lovely.</em></h2>{settings.phone && <a href={`tel:${settings.phone}`}><span>Phone</span>{settings.phone}</a>}{settings.email && <a href={`mailto:${settings.email}`}><span>Email</span>{settings.email}</a>}{settings.address && <div><span>Find us</span>{settings.address}</div>}{settings.workingDays.length > 0 && <div><span>Working days</span>{settings.workingDays.join(' · ')}</div>}{settings.workingHours && <div><span>Working hours</span>{settings.workingHours}</div>}{settings.whatsapp && <a href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer"><span>WhatsApp</span>Send us a message <ArrowUpRight size={14} /></a>}<p className="verified-note">Only confirmed business details are displayed here.</p></div><div className="contact-form-wrap"><h3>Send us a note</h3>{sent ? <div className="form-success"><Check /><h3>Message received</h3><p>Thank you for reaching out. We’ll be in touch.</p></div> : <form onSubmit={submit} className="form-stack"><label>Your name<input name="name" required maxLength={100} autoComplete="name" /></label><label>Email address<input name="email" type="email" required maxLength={254} autoComplete="email" /></label><label>How can we help?<textarea name="message" rows={5} required maxLength={2000} /></label>{error && <p className="form-error">{error}</p>}<button className="button button-dark" type="submit">Send message <ArrowRight size={15} /></button></form>}</div></section>{settings.address && <section className="map-section"><iframe title="Business location" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://www.google.com/maps?q=${encodeURIComponent(settings.address)}&output=embed`} /><span className="map-label">Find your way <ArrowUpRight size={14} /></span></section>}</main>
}

function Book({ services, packages, settings }: { services: Service[]; packages: PackageItem[]; settings: BusinessSettings }) {
  const [query] = useSearchParams()
  const [complete, setComplete] = useState<Appointment | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const serviceId = query.get('service') || ''
  const packageId = query.get('package') || ''
  const [selectedService, setSelectedService] = useState(serviceId)
  const [selectedPackage, setSelectedPackage] = useState(packageId)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const form = new FormData(event.currentTarget)
    const data = Object.fromEntries(form)
    if (settings.workingDays.length) {
      const requestedDay = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${data.preferredDate}T00:00:00Z`))
      if (!settings.workingDays.some(day => day.toLowerCase() === requestedDay.toLowerCase())) {
        setError(`Please choose one of our working days: ${settings.workingDays.join(', ')}.`)
        return
      }
    }
    setLoading(true)
    try {
      const result = await api<Appointment>('/public/appointments', { method: 'POST', body: JSON.stringify({ ...data, packageId: data.packageId || undefined }) })
      setComplete(result)
    } catch (err) { setError(err instanceof Error ? err.message : 'Your request could not be sent. Please try again.') }
    finally { setLoading(false) }
  }
  const whatsappText = complete ? `Hello, I’ve submitted an appointment request. Reference: ${complete._id}. Name: ${complete.customerName}. Preferred date: ${complete.preferredDate} at ${complete.preferredTime}.` : ''
  return <main><PageIntro label="Your moment starts here" title={<>Request an<br /><em>appointment.</em></>} description="Tell us what works for you. Our team will review your request and contact you to confirm availability." /><section className="section booking-section"><div className="booking-aside"><span className="eyebrow">A note before you begin</span><h2>Consider this<br /><em>your first hello.</em></h2><p>{settings.appointmentPolicy}</p><div className="booking-promise"><CalendarDays size={18} /><span>No payment is taken online.<br />Appointments are confirmed by our team.</span></div>{settings.phone && <a className="text-link" href={`tel:${settings.phone}`}>Prefer to call? {settings.phone}</a>}</div><div className="booking-form-wrap">{complete ? <div className="booking-success"><div className="success-icon"><Check /></div><span className="eyebrow">Request received</span><h2>Thank you,<br /><em>{complete.customerName}.</em></h2><p>Your request is pending review. We’ll be in touch to confirm your appointment — it is not confirmed until you hear from us.</p><div className="request-summary"><span>Request reference</span><b>{complete._id.slice(-8).toUpperCase()}</b><span>Preferred date & time</span><b>{complete.preferredDate} · {complete.preferredTime}</b></div>{settings.whatsapp && <a className="button button-dark" target="_blank" rel="noreferrer" href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(whatsappText)}`}><MessageCircle size={16} />Continue on WhatsApp</a>}<Link className="text-link" to="/">Return home <ArrowRight size={15} /></Link></div> : <><div className="form-heading"><span className="eyebrow">Appointment request</span><span className="form-step">01 — 03</span></div>{services.filter(item => item.active).length === 0 && <p className="form-disclaimer">Online appointment requests will open once the owner adds verified services. Please contact the team in the meantime.</p>}{settings.workingDays.length > 0 && <p className="form-disclaimer">Appointments are available on: {settings.workingDays.join(', ')}.</p>}<form onSubmit={submit} className="form-stack booking-form"><div className="form-row"><label>Choose a service<select name="serviceId" value={selectedService} onChange={event => setSelectedService(event.target.value)} required><option value="">Select a service</option>{services.filter(item => item.active).map(item => <option key={item._id} value={item._id}>{item.name}</option>)}</select></label><label>Choose a package<select name="packageId" value={selectedPackage} onChange={event => setSelectedPackage(event.target.value)}><option value="">Select a package (optional)</option>{packages.filter(item => item.active).map(item => <option key={item._id} value={item._id}>{item.name}</option>)}</select></label></div><div className="form-row"><label>Preferred date<input type="date" name="preferredDate" min={new Date().toISOString().slice(0, 10)} required /></label><label>Preferred time<input type="time" name="preferredTime" required /></label></div><div className="form-row"><label>Your name<input name="customerName" autoComplete="name" required maxLength={100} /></label><label>Phone number<input name="phone" type="tel" autoComplete="tel" required maxLength={30} /></label></div><label>Anything else we should know? <span className="optional">(optional)</span><textarea name="notes" rows={4} maxLength={1000} placeholder="Share a little more about what you’re looking for..." /></label>{error && <p className="form-error">{error}</p>}<button className="button button-dark" type="submit" disabled={loading || services.filter(item => item.active).length === 0}>{loading ? 'Sending request…' : 'Send appointment request'} <ArrowRight size={15} /></button><p className="form-disclaimer">Your request is pending until personally confirmed. No payment is collected online.</p></form></>}</div></section></main>
}

function Callout() { return <section className="callout"><span className="eyebrow">Whenever you’re ready</span><h2>Your next chapter<br />starts with <em>a hello.</em></h2><Link to="/book" className="button button-dark">Request an appointment <ArrowRight size={15} /></Link></section> }

function AdminLogin() {
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setError('')
    const form = new FormData(event.currentTarget)
    try { await api('/admin/auth/login', { method: 'POST', body: JSON.stringify(Object.fromEntries(form)) }); navigate('/admin') }
    catch (err) { setError(err instanceof Error ? err.message : 'Unable to sign in.') }
    finally { setLoading(false) }
  }
  return <main className="admin-login"><div className="admin-login-card"><Brand /><span className="eyebrow">Owner access</span><h1>Welcome <em>back.</em></h1><p>Sign in to manage your website and appointment requests.</p><form className="form-stack" onSubmit={submit}><label>Email address<input type="email" name="email" autoComplete="username" required /></label><label>Password<input type="password" name="password" autoComplete="current-password" required /></label>{error && <p className="form-error">{error}</p>}<button className="button button-dark" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'} <ArrowRight size={15} /></button></form><Link to="/" className="text-link">Back to the website</Link></div></main>
}

function Admin() {
  const [authed, setAuthed] = useState(false)
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [messages, setMessages] = useState<{ _id: string; name: string; email: string; message: string; createdAt: string; read: boolean }[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [packages, setPackages] = useState<PackageItem[]>([])
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [gallery, setGallery] = useState<GalleryImage[]>([])
  const [settings, setSettings] = useState<BusinessSettings>(defaultSettings)
  const [tab, setTab] = useState('Appointments')
  const [status, setStatus] = useState('all')
  const [search, setSearch] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(true)
  const [editing, setEditing] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  async function load() {
    setBusy(true); setError('')
    try {
      const [a, s, p, g, t, m, b] = await Promise.all([
        api<Appointment[]>('/admin/appointments'),
        api<Service[]>('/admin/services'),
        api<PackageItem[]>('/admin/packages'),
        api<GalleryImage[]>('/admin/gallery'),
        api<Testimonial[]>('/admin/testimonials'),
        api<{ _id: string; name: string; email: string; message: string; createdAt: string; read: boolean }[]>('/admin/messages'),
        api<BusinessSettings>('/admin/settings'),
      ])
      setAppointments(a); setServices(s); setPackages(p); setGallery(g); setTestimonials(t); setMessages(m); setSettings(b); setAuthed(true)
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to load dashboard.'); setAuthed(false) }
    finally { setBusy(false) }
  }
  useEffect(() => { void load() }, [])
  async function updateAppointment(id: string, patch: Partial<Appointment>) {
    setError(''); setMessage('')
    try { const updated = await api<Appointment>(`/admin/appointments/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }); setAppointments(old => old.map(item => item._id === id ? updated : item)); setMessage('Appointment updated.') }
    catch (err) { setError(err instanceof Error ? err.message : 'Update failed.') }
  }
  async function saveRecord(path: string, record: Record<string, unknown>, id?: string) {
    setError(''); setMessage('')
    try {
      const saved = await api<Record<string, unknown>>(id ? `${path}/${id}` : path, { method: id ? 'PATCH' : 'POST', body: JSON.stringify(record) })
      if (path === '/admin/services') setServices(old => id ? old.map(item => item._id === id ? saved as unknown as Service : item) : [...old, saved as unknown as Service])
      if (path === '/admin/packages') setPackages(old => id ? old.map(item => item._id === id ? saved as unknown as PackageItem : item) : [...old, saved as unknown as PackageItem])
      setMessage('Changes saved.'); setEditing(null); setCreateOpen(false)
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to save changes.') }
  }
  async function removeRecord(path: string, id: string) {
    if (!window.confirm('Delete this item? This cannot be undone.')) return
    try { await api(`${path}/${id}`, { method: 'DELETE' }); if (path.includes('services')) setServices(old => old.filter(item => item._id !== id)); else if (path.includes('packages')) setPackages(old => old.filter(item => item._id !== id)); else setGallery(old => old.filter(item => item._id !== id)); setMessage('Item deleted.') }
    catch (err) { setError(err instanceof Error ? err.message : 'Delete failed.') }
  }
  async function saveGallery(values: { title: string; category: string; imageUrl: string; publicId: string }) {
    const image = await api<GalleryImage>('/admin/gallery', { method: 'POST', body: JSON.stringify({ ...values, active: true, order: gallery.length }) })
    setGallery(old => [...old, image]); setMessage('Gallery image added.')
  }
  async function updateGallery(id: string, patch: Partial<GalleryImage>) {
    try {
      const updated = await api<GalleryImage>(`/admin/gallery/${id}`, { method: 'PATCH', body: JSON.stringify(patch) })
      setGallery(old => old.map(image => image._id === id ? updated : image)); setMessage('Gallery updated.')
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to update gallery.') }
  }
  async function moveGallery(id: string, direction: -1 | 1) {
    const index = gallery.findIndex(image => image._id === id)
    const target = index + direction
    if (index < 0 || target < 0 || target >= gallery.length) return
    const reordered = [...gallery]
    ;[reordered[index], reordered[target]] = [reordered[target], reordered[index]]
    const normalized = reordered.map((image, order) => ({ ...image, order }))
    try {
      await Promise.all([normalized[index], normalized[target]].map(image => api(`/admin/gallery/${image._id}`, { method: 'PATCH', body: JSON.stringify({ order: image.order }) })))
      setGallery(normalized); setMessage('Gallery order updated.')
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to change gallery order.') }
  }
  async function saveTestimonial(values: { name: string; quote: string; attribution: string; active: boolean }) {
    try { const testimonial = await api<Testimonial>('/admin/testimonials', { method: 'POST', body: JSON.stringify({ ...values, order: testimonials.length }) }); setTestimonials(old => [...old, testimonial]); setMessage('Customer story added.') }
    catch (err) { setError(err instanceof Error ? err.message : 'Unable to save story.') }
  }
  async function updateTestimonial(id: string, patch: Partial<Testimonial>) {
    try { const testimonial = await api<Testimonial>(`/admin/testimonials/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }); setTestimonials(old => old.map(item => item._id === id ? testimonial : item)); setMessage('Customer story updated.') }
    catch (err) { setError(err instanceof Error ? err.message : 'Unable to update story.') }
  }
  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const values = { ...Object.fromEntries(form), workingDays: String(form.get('workingDays') || '').split(',').map(day => day.trim()).filter(Boolean) } as unknown as BusinessSettings
    try { const saved = await api<BusinessSettings>('/admin/settings', { method: 'PUT', body: JSON.stringify(values) }); setSettings(saved); setMessage('Website details updated.') }
    catch (err) { setError(err instanceof Error ? err.message : 'Unable to save settings.') }
  }
  async function signOut() { await api('/admin/auth/logout', { method: 'POST' }).catch(() => undefined); window.location.href = '/' }
  if (busy) return <main className="admin-page"><div className="admin-loading">Loading your studio…</div></main>
  if (!authed) return <main className="admin-login"><div className="admin-login-card"><Brand /><span className="eyebrow">Owner dashboard</span><h1>Secure <em>access.</em></h1><p>{error}</p><Link className="button button-dark" to="/admin/login">Sign in to continue <ArrowRight size={15} /></Link><Link className="text-link" to="/">Back to website</Link></div></main>
  const filtered = appointments.filter(item => (status === 'all' || item.status === status) && (!dateFilter || item.preferredDate.slice(0, 10) === dateFilter) && `${item.customerName} ${item.phone} ${item.serviceName}`.toLowerCase().includes(search.toLowerCase()))
  const counts = { total: appointments.length, pending: appointments.filter(x => x.status === 'PENDING').length, confirmed: appointments.filter(x => x.status === 'CONFIRMED').length, completed: appointments.filter(x => x.status === 'COMPLETED').length }
  const tabs = ['Appointments', 'Services', 'Packages', 'Gallery', 'Reviews', 'Messages', 'Website details']
  return <main className="admin-page"><div className="admin-top"><Brand /><div><span className="admin-label">OWNER DASHBOARD</span><button className="text-link" onClick={signOut}>Sign out <ArrowUpRight size={14} /></button></div></div><div className="admin-welcome"><div><span className="eyebrow">A little room to manage things</span><h1>Good to see you <em>here.</em></h1><p>Manage your appointment requests and website details.</p></div><Link className="button button-outline" to="/" target="_blank">View website <ArrowUpRight size={15} /></Link></div><div className="admin-tabs">{tabs.map(item => <button onClick={() => { setTab(item); setMessage(''); setError('') }} className={tab === item ? 'active' : ''} key={item}>{item}</button>)}</div>{message && <div className="admin-alert success">{message}</div>}{error && <div className="admin-alert error">{error}</div>}
    {tab === 'Appointments' && <><div className="stats-grid">{[['All requests', counts.total], ['Pending', counts.pending], ['Confirmed', counts.confirmed], ['Completed', counts.completed]].map(([label, value]) => <div className="stat-card" key={label}><span>{label}</span><b>{value}</b></div>)}</div><section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">Your calendar, your call</span><h2>Appointment requests</h2></div><button className="icon-button" onClick={() => void load()} aria-label="Refresh appointments"><Clock3 size={17} /></button></div><div className="admin-filters"><input placeholder="Search name, phone or service" value={search} onChange={event => setSearch(event.target.value)} /><select value={status} onChange={event => setStatus(event.target.value)}><option value="all">All statuses</option>{['PENDING', 'CONFIRMED', 'REJECTED', 'RESCHEDULED', 'CANCELLED', 'COMPLETED'].map(value => <option key={value} value={value}>{value}</option>)}</select><input type="date" aria-label="Filter appointments by date" value={dateFilter} onChange={event => setDateFilter(event.target.value)} /></div><div className="appointment-list">{filtered.map(item => <AppointmentRow key={item._id} item={item} onUpdate={updateAppointment} />)}{filtered.length === 0 && <div className="admin-empty">No appointment requests match your filters.</div>}</div></section></>}
    {tab === 'Services' && <AdminCatalog title="Services" items={services} onSave={(item,id) => saveRecord('/admin/services',item,id)} onDelete={id => removeRecord('/admin/services',id)} createOpen={createOpen} setCreateOpen={setCreateOpen} editing={editing} setEditing={setEditing} />}
    {tab === 'Packages' && <AdminCatalog title="Packages" items={packages} onSave={(item,id) => saveRecord('/admin/packages',item,id)} onDelete={id => removeRecord('/admin/packages',id)} createOpen={createOpen} setCreateOpen={setCreateOpen} editing={editing} setEditing={setEditing} />}
    {tab === 'Gallery' && <AdminGallery gallery={gallery} onSave={saveGallery} onToggle={updateGallery} onMove={moveGallery} onDelete={id => removeRecord('/admin/gallery', id)} />}
    {tab === 'Reviews' && <AdminTestimonials testimonials={testimonials} onSave={saveTestimonial} onToggle={updateTestimonial} onDelete={id => removeRecord('/admin/testimonials', id)} />}
    {tab === 'Messages' && <section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">Notes from your community</span><h2>Contact messages</h2></div></div>{messages.length ? messages.map(message => <article className="message-card" key={message._id}><div><h3>{message.name}</h3><a href={`mailto:${message.email}`}>{message.email}</a><span>{new Date(message.createdAt).toLocaleString()}</span></div><p>{message.message}</p><button className="text-link" onClick={async () => { try { const updated = await api<typeof message>(`/admin/messages/${message._id}`, { method: 'PATCH', body: JSON.stringify({ read: !message.read }) }); setMessages(old => old.map(item => item._id === message._id ? updated : item)) } catch (err) { setError(err instanceof Error ? err.message : 'Unable to update message.') } }}>{message.read ? 'Mark unread' : 'Mark read'}</button></article>) : <p className="admin-empty">No contact messages yet.</p>}</section>}
    {tab === 'Website details' && <><section className="admin-panel settings-panel"><span className="eyebrow">Your brand, your words</span><h2>Website details</h2><p>Only enter details that have been verified by the business.</p><form className="form-stack" onSubmit={saveSettings}><div className="form-row"><label>Business name<input name="businessName" defaultValue={settings.businessName} required /></label><label>Tagline<input name="tagline" defaultValue={settings.tagline} /></label></div><label>Introduction<textarea name="introduction" defaultValue={settings.introduction} rows={2} /></label><label>About<textarea name="about" defaultValue={settings.about} rows={4} /></label><div className="form-row"><label>Phone<input name="phone" defaultValue={settings.phone} /></label><label>WhatsApp number (international format)<input name="whatsapp" defaultValue={settings.whatsapp} placeholder="e.g. 212..." /></label></div><div className="form-row"><label>Email<input name="email" type="email" defaultValue={settings.email} /></label><label>Instagram URL<input name="instagram" defaultValue={settings.instagram} /></label></div><label>Business address<input name="address" defaultValue={settings.address} /></label><label>Working hours<textarea name="workingHours" defaultValue={settings.workingHours} rows={2} /></label><label>Available working days (comma-separated)<input name="workingDays" defaultValue={settings.workingDays.join(', ')} placeholder="e.g. Monday, Tuesday, Wednesday" /></label><label>Appointment policy<textarea name="appointmentPolicy" defaultValue={settings.appointmentPolicy} rows={3} /></label><button className="button button-dark">Save website details <ArrowRight size={15} /></button></form></section><AdminAccount /></>}
  </main>
}

function AppointmentRow({ item, onUpdate }: { item: Appointment; onUpdate: (id: string, patch: Partial<Appointment>) => void }) {
  const [notes, setNotes] = useState(item.internalNotes || '')
  const [reschedule, setReschedule] = useState(false)
  return <article className="appointment-row"><div className="appointment-main"><div className="appointment-avatar">{item.customerName.slice(0, 1).toUpperCase()}</div><div><h3>{item.customerName}</h3><a href={`tel:${item.phone}`}>{item.phone}</a><p>{item.serviceName || 'Service to be discussed'}{item.packageName ? ` · ${item.packageName}` : ''}</p></div></div><div className="appointment-time"><b>{item.preferredDate}</b><span>{item.preferredTime}</span></div><span className={`status-pill ${item.status.toLowerCase()}`}>{item.status}</span><div className="appointment-actions"><select aria-label={`Change status for ${item.customerName}`} value={item.status} onChange={event => void onUpdate(item._id, { status: event.target.value })}>{['PENDING', 'CONFIRMED', 'REJECTED', 'RESCHEDULED', 'CANCELLED', 'COMPLETED'].map(value => <option key={value}>{value}</option>)}</select><button className="text-link" onClick={() => setReschedule(!reschedule)}>{reschedule ? 'Close' : 'Reschedule'}</button></div>{reschedule && <div className="appointment-edit"><input id={`date-${item._id}`} aria-label="New appointment date" type="date" defaultValue={item.preferredDate.slice(0, 10)} /><input id={`time-${item._id}`} aria-label="New appointment time" type="time" defaultValue={item.preferredTime} /><button className="button button-dark" onClick={() => { const date = (document.getElementById(`date-${item._id}`) as HTMLInputElement).value; const time = (document.getElementById(`time-${item._id}`) as HTMLInputElement).value; if (date && time) void onUpdate(item._id, { preferredDate: date, preferredTime: time, status: 'RESCHEDULED' }) }}>Save new time</button></div>}<div className="internal-notes"><label htmlFor={`notes-${item._id}`}>Internal notes</label><textarea id={`notes-${item._id}`} value={notes} onChange={event => setNotes(event.target.value)} maxLength={1000} placeholder="Visible to the team only" /><button className="text-link" onClick={() => void onUpdate(item._id, { internalNotes: notes })}>Save note</button></div>{item.notes && <p className="customer-note"><b>Customer note:</b> {item.notes}</p>}</article>
}

function AdminGallery({ gallery, onSave, onToggle, onMove, onDelete }: { gallery: GalleryImage[]; onSave: (values: { title: string; category: string; imageUrl: string; publicId: string }) => void; onToggle: (id: string, patch: Partial<GalleryImage>) => void; onMove: (id: string, direction: -1 | 1) => void; onDelete: (id: string) => void }) {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!file) { setError('Choose an image to upload.'); return }
    setError(''); setBusy(true)
    try {
      const data = new FormData()
      data.append('image', file)
      const uploaded = await api<{ imageUrl: string; publicId: string }>('/admin/media', { method: 'POST', body: data })
      await onSave({ title, category, imageUrl: uploaded.imageUrl, publicId: uploaded.publicId })
      setTitle(''); setCategory(''); setFile(null)
      const input = document.getElementById('gallery-upload') as HTMLInputElement | null
      if (input) input.value = ''
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to upload the image.') }
    finally { setBusy(false) }
  }
  return <section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">Real images, shared with care</span><h2>Gallery</h2></div></div><p className="gallery-admin-note">Only upload authentic business images that you own or have permission to share. Supported formats: JPEG, PNG and WebP, up to 8 MB.</p><form className="catalog-form form-stack" onSubmit={submit}><div className="form-row"><label>Image title<input value={title} onChange={event => setTitle(event.target.value)} required maxLength={150} /></label><label>Category<input value={category} onChange={event => setCategory(event.target.value)} required maxLength={80} placeholder="Studio, treatment, product…" /></label></div><label>Image file<input id="gallery-upload" type="file" accept="image/jpeg,image/png,image/webp" required onChange={event => setFile(event.target.files?.[0] || null)} /></label>{error && <p className="form-error">{error}</p>}<button className="button button-dark" disabled={busy}>{busy ? 'Uploading image…' : 'Upload approved image'} <Plus size={15} /></button></form>{gallery.length === 0 ? <p className="admin-empty">No gallery images uploaded yet.</p> : <div className="gallery-admin-grid">{gallery.map((image, index) => <article className="gallery-admin-card" key={image._id}><img src={image.imageUrl} alt={image.title} /><div><h3>{image.title}</h3><span>{image.category}</span><div className="gallery-admin-actions"><button className="text-link" onClick={() => onToggle(image._id, { active: !image.active })}>{image.active ? 'Hide from site' : 'Publish'}</button><button className="text-link" disabled={index === 0} onClick={() => onMove(image._id, -1)}>Move up</button><button className="text-link" disabled={index === gallery.length - 1} onClick={() => onMove(image._id, 1)}>Move down</button><button className="text-link delete-link" onClick={() => onDelete(image._id)}>Delete</button></div></div></article>)}</div>}</section>
}

function AdminTestimonials({ testimonials, onSave, onToggle, onDelete }: { testimonials: Testimonial[]; onSave: (values: { name: string; quote: string; attribution: string; active: boolean }) => void; onToggle: (id: string, patch: Partial<Testimonial>) => void; onDelete: (id: string) => void }) {
  const [name, setName] = useState('')
  const [quote, setQuote] = useState('')
  const [attribution, setAttribution] = useState('')
  const [active, setActive] = useState(true)
  return <section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">Only with permission</span><h2>Customer stories</h2></div></div><p className="gallery-admin-note">Publish only genuine customer feedback that you have permission to share. Check the approval box before publishing.</p><form className="catalog-form form-stack" onSubmit={event => { event.preventDefault(); onSave({ name, quote, attribution, active }); setName(''); setQuote(''); setAttribution('') }}><label>Customer name or approved attribution<input value={name} onChange={event => setName(event.target.value)} required maxLength={100} /></label><label>Approved customer quote<textarea value={quote} onChange={event => setQuote(event.target.value)} required rows={3} maxLength={1000} /></label><label>Attribution (optional)<input value={attribution} onChange={event => setAttribution(event.target.value)} maxLength={100} /></label><label className="checkbox-label"><input type="checkbox" checked={active} onChange={event => setActive(event.target.checked)} /> Publish this approved story</label><button className="button button-dark">Add customer story <Plus size={15} /></button></form>{testimonials.map(item => <article className="catalog-admin-row" key={item._id}><div><h3>{item.name}</h3><p>“{item.quote}”</p><span className={`status-pill ${item.active ? 'confirmed' : 'cancelled'}`}>{item.active ? 'PUBLISHED' : 'HIDDEN'}</span></div><div className="catalog-admin-actions"><button className="text-link" onClick={() => onToggle(item._id, { active: !item.active })}>{item.active ? 'Hide' : 'Publish'}</button><button className="text-link delete-link" onClick={() => onDelete(item._id)}>Delete</button></div></article>)}{testimonials.length === 0 && <p className="admin-empty">No customer stories added. Add only genuine reviews with permission.</p>}</section>
}

function AdminAccount() {
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    setError(''); setMessage('')
    try {
      await api('/admin/auth/password', { method: 'PATCH', body: JSON.stringify(Object.fromEntries(values)) })
      form.reset(); setMessage('Password updated.')
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to update password.') }
  }
  return <section className="admin-panel settings-panel"><span className="eyebrow">Keep your owner access secure</span><h2>Account settings</h2><form className="form-stack" onSubmit={submit}><label>Current password<input name="currentPassword" type="password" autoComplete="current-password" required /></label><label>New password<input name="newPassword" type="password" autoComplete="new-password" minLength={12} required /></label><label>Confirm new password<input name="confirmPassword" type="password" autoComplete="new-password" minLength={12} required /></label>{error && <p className="form-error">{error}</p>}{message && <p className="form-success-message">{message}</p>}<button className="button button-dark">Update password</button></form></section>
}

function AdminCatalog({ title, items, onSave, onDelete, createOpen, setCreateOpen, editing, setEditing }: { title: string; items: (Service | PackageItem)[]; onSave: (item: Record<string, unknown>, id?: string) => Promise<void>; onDelete: (id: string) => void; createOpen: boolean; setCreateOpen: (open: boolean) => void; editing: string | null; setEditing: (id: string | null) => void }) {
  return <section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">Keep your catalogue current</span><h2>{title}</h2></div><button className="button button-dark" onClick={() => { setCreateOpen(!createOpen); setEditing(null) }}><Plus size={15} /> Add {title.slice(0, -1).toLowerCase()}</button></div>{createOpen && <CatalogForm title={title} onCancel={() => setCreateOpen(false)} onSave={item => onSave(item)} />}{items.map(item => <div className="catalog-admin-row" key={item._id}>{editing === item._id ? <CatalogForm title={title} initial={item} onCancel={() => setEditing(null)} onSave={values => onSave(values, item._id)} /> : <><div><h3>{item.name}</h3><p>{item.description || 'No description added.'}</p><span className={`status-pill ${item.active ? 'confirmed' : 'cancelled'}`}>{item.active ? 'ACTIVE' : 'INACTIVE'}</span></div><div className="catalog-admin-actions"><button className="text-link" onClick={() => { setEditing(item._id); setCreateOpen(false) }}>Edit</button><button className="text-link delete-link" onClick={() => onDelete(item._id)}>Delete</button></div></>}</div>)}{items.length === 0 && !createOpen && <p className="admin-empty">Nothing added yet. Create your first item above.</p>}</section>
}

function CatalogForm({ title, initial, onSave, onCancel }: { title: string; initial?: Service | PackageItem; onSave: (item: Record<string, unknown>) => Promise<void>; onCancel: () => void }) {
  const isService = title === 'Services'
  const [name, setName] = useState(initial?.name || '')
  const [description, setDescription] = useState(initial?.description || '')
  const [active, setActive] = useState(initial?.active ?? true)
  const [duration, setDuration] = useState(isService && initial && 'duration' in initial ? initial.duration || '' : '')
  const [price, setPrice] = useState(initial?.price?.toString() || '')
  const [imageUrl, setImageUrl] = useState(isService && initial && 'imageUrl' in initial ? initial.imageUrl || '' : '')
  const [category, setCategory] = useState(isService && initial && 'category' in initial ? initial.category || '' : '')
  const [included, setIncluded] = useState(!isService && initial && 'includedServices' in initial ? initial.includedServices.join(', ') : '')
  const [badge, setBadge] = useState(!isService && initial && 'promotionalBadge' in initial ? initial.promotionalBadge || '' : '')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError('')
    try {
      let uploadedImageUrl = imageUrl
      if (isService && imageFile) {
        const formData = new FormData()
        formData.append('image', imageFile)
        const uploaded = await api<{ imageUrl: string }>('/admin/media', { method: 'POST', body: formData })
        uploadedImageUrl = uploaded.imageUrl
      }
      await onSave({ name, description, active, duration: isService ? duration : undefined, price: price ? Number(price) : undefined, imageUrl: isService ? uploadedImageUrl : undefined, category: isService ? category : undefined, includedServices: isService ? undefined : included.split(',').map(x => x.trim()).filter(Boolean), promotionalBadge: isService ? undefined : badge })
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to save this item.') }
    finally { setSaving(false) }
  }
  return <form className="catalog-form form-stack" onSubmit={submit}><div className="form-row"><label>Name<input value={name} onChange={event => setName(event.target.value)} required maxLength={100} /></label><label>Price (optional)<input type="number" min="0" step="0.01" value={price} onChange={event => setPrice(event.target.value)} /></label></div><label>Description<textarea value={description} onChange={event => setDescription(event.target.value)} rows={2} /></label>{isService ? <><div className="form-row"><label>Category<input value={category} onChange={event => setCategory(event.target.value)} /></label><label>Duration<input value={duration} onChange={event => setDuration(event.target.value)} placeholder="e.g. 45 minutes" /></label></div><label>Upload service image (optional)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => setImageFile(event.target.files?.[0] || null)} /></label><label>Or enter an existing HTTPS image URL<input type="url" value={imageUrl} onChange={event => setImageUrl(event.target.value)} /></label></> : <><label>Included services (comma separated)<input value={included} onChange={event => setIncluded(event.target.value)} /></label><label>Promotional badge (optional)<input value={badge} onChange={event => setBadge(event.target.value)} /></label></>}<label className="checkbox-label"><input type="checkbox" checked={active} onChange={event => setActive(event.target.checked)} /> Published on the website</label>{error && <p className="form-error">{error}</p>}<div className="form-row"><button type="submit" className="button button-dark" disabled={saving}>{saving ? 'Saving…' : `Save ${title.slice(0, -1).toLowerCase()}`}</button><button type="button" className="button button-outline" onClick={onCancel}>Cancel</button></div></form>
}

export default function App() {
  const content = useContent()
  const location = useLocation()
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 1400)
    return () => window.clearTimeout(timer)
  }, [])
  useEffect(() => {
    const titles: Record<string, string> = {
      '/': 'Aesthetics & Cosmetics | Beauty, Aesthetics & Personalized Care',
      '/about': 'Our Story | Aesthetics & Cosmetics',
      '/services': 'Beauty Services | Aesthetics & Cosmetics',
      '/packages': 'Packages & Offers | Aesthetics & Cosmetics',
      '/gallery': 'Gallery | Aesthetics & Cosmetics',
      '/contact': 'Contact | Aesthetics & Cosmetics',
      '/book': 'Request an Appointment | Aesthetics & Cosmetics',
      '/admin/login': 'Owner Sign In | Aesthetics & Cosmetics',
    }
    document.title = titles[location.pathname] || 'Owner Dashboard | Aesthetics & Cosmetics'
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (description) description.content = location.pathname === '/book'
      ? 'Request an appointment. Requests are reviewed and confirmed personally; no online payment.'
      : 'Explore beauty services and request a personal appointment.'
    const openGraph = document.querySelector<HTMLMetaElement>('meta[property="og:title"]')
    if (openGraph) openGraph.content = document.title
  }, [location.pathname])
  return <><AnimatePresence>{loading && <motion.div className="page-loader" initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.55 }}>
    <div className="loader-mark">AESTHETICS</div>
    <span>BEAUTY & PERSONALIZED CARE</span>
    <div className="loader-line"><i /></div>
  </motion.div>}</AnimatePresence><Header /><AnimatePresence mode="wait"><Routes>
    <Route path="/" element={<Home {...content} />} />
    <Route path="/about" element={<About settings={content.settings} />} />
    <Route path="/services" element={<Services services={content.services} />} />
    <Route path="/packages" element={<Packages packages={content.packages} />} />
    <Route path="/gallery" element={<Gallery gallery={content.gallery} />} />
    <Route path="/contact" element={<Contact settings={content.settings} />} />
    <Route path="/book" element={<Book services={content.services} packages={content.packages} settings={content.settings} />} />
    <Route path="/admin/login" element={<AdminLogin />} />
    <Route path="/admin" element={<Admin />} />
    <Route path="*" element={<main className="not-found"><span className="eyebrow">This page is elsewhere</span><h1>Let’s find our<br /><em>way back.</em></h1><Link to="/" className="button button-dark">Return home <ArrowRight size={15} /></Link></main>} />
  </Routes></AnimatePresence><Footer settings={content.settings} /><WhatsApp settings={content.settings} /></>
}
