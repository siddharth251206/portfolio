import { useState } from 'react'
import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { contacts, profile } from '../assets/portfolioData.json'
import { Section, Socials } from './Shared'

// Browser identifiers from the existing EmailJS integration. Never use a private key here.
const service = import.meta.env.VITE_EMAILJS_SERVICE_ID ?? 'service_wuaexb9'
const template = import.meta.env.VITE_EMAILJS_TEMPLATE_ID ?? 'template_6v8hwv3'
const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY ?? '53K4RKN6pslJLDVIG'

function ContactForm() {
  const [status, setStatus] = useState('')
  const busy = status === 'Sending…'
  async function submit(e) {
    e.preventDefault()
    if (busy) return
    const form = e.currentTarget
    if (Array.from(new FormData(form).values()).some((v) => !v.trim())) {
      setStatus('Please enter your name, email and a message.')
      return
    }
    setStatus('Sending…')
    try {
      const { default: emailjs } = await import('@emailjs/browser')
      await emailjs.sendForm(service, template, form, { publicKey })
      setStatus('Thanks! Your message was sent.')
      form.reset()
    } catch {
      setStatus('I couldn’t receive your message. Please try again or use the email link.')
    }
  }
  if (![service, template, publicKey].every((v) => v.trim())) return null
  return (
    <form onSubmit={submit} aria-label="Contact Siddharth">
      <label>
        Name
        <input name="name" autoComplete="name" maxLength={100} required readOnly={busy} />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" maxLength={254} required readOnly={busy} />
      </label>
      <label>
        Message
        <textarea rows={4} name="message" maxLength={4000} required readOnly={busy} />
      </label>
      <button className="button primary" disabled={busy}>
        Send message
        <ArrowUpRight />
      </button>
      <p role="status">{status}</p>
    </form>
  )
}

export default function Footer() {
  return (
    <Section id="contact" title="Get in touch">
      <div className="about-grid">
        <div>
          <p>{profile.interests}</p>
          <a className="email" href={'mailto:' + contacts.email}>
            {contacts.email}
            <ArrowUpRight />
          </a>
          <Socials full />
        </div>
        <ContactForm />
      </div>
      <footer>
        © {new Date().getFullYear()} {profile.name}
        <Link to="/#hero" className="text-link">
          Back to top <ArrowUp size={17} />
        </Link>
      </footer>
    </Section>
  )
}
