import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, Moon, Sun, X, ArrowUpRight } from 'lucide-react'
import { profile } from '../assets/portfolioData.json'

const links = {
  hero: 'Home',
  experience: 'Experience',
  projects: 'Work',
  leadership: 'Leadership',
  about: 'About',
  contact: 'Contact',
}

export default function Navbar() {
  const { pathname, key } = useLocation()
  const [active, setActive] = useState('hero')
  const [open, setOpen] = useState(false)
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark')
  const toggle = useRef(null)
  const header = useRef(null)
  useEffect(() => {
    const sections = [...document.querySelectorAll('main > section')]
    function update() {
      let current = 'hero'
      for (const el of sections) if (el.getBoundingClientRect().top <= 110) current = el.id
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2)
        current = 'contact'
      setActive(['skills', 'achievements'].includes(current) ? 'about' : current)
    }
    update()
    window.addEventListener('scroll', update)
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [key])
  useEffect(() => {
    if (!open) return
    function close(e) {
      if (e.key === 'Escape') {
        setOpen(false)
        toggle.current.focus()
      } else if (!header.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('keydown', close)
    document.addEventListener('pointerdown', close)
    document.addEventListener('focusin', close)
    return () => {
      document.removeEventListener('keydown', close)
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('focusin', close)
    }
  }, [open])
  function theme() {
    const value = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = value
    setDark(!dark)
    try {
      localStorage.setItem('theme', value)
    } catch {
      /* Storage disabled */
    }
  }
  return (
    <header ref={header} className="site-header">
      <div className="wrap bar">
        <Link className="signature" to="/#hero" onClick={() => setOpen(false)}>
          {profile.name}
        </Link>
        <button className="circle theme" onClick={theme} aria-label="Dark mode" aria-pressed={dark}>
          {dark ? <Sun /> : <Moon />}
        </button>
        <button
          ref={toggle}
          className="circle menu"
          aria-label="Navigation menu"
          aria-expanded={open}
          aria-controls="navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="navigation" aria-label="Main" className={open ? 'open' : ''}>
          {Object.entries(links).map(([id, label]) => (
            <Link
              key={id}
              to={'/#' + id}
              onClick={() => setOpen(false)}
              aria-current={
                (
                  pathname === '/'
                    ? active === id
                    : pathname.startsWith('/project/') && id === 'projects'
                )
                  ? 'location'
                  : undefined
              }
            >
              {label}
              {id === 'contact' && <ArrowUpRight size={16} />}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}
