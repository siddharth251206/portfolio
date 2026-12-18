import { ArrowDownRight, FileText, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { LazyMotion, domAnimation, m as Motion, useReducedMotion } from 'framer-motion'
import { profile } from '../assets/portfolioData.json'
import { Socials } from './Shared'

function Portrait() {
  const reduced = useReducedMotion()
  return (
    <figure className="portrait">
      <div className="portrait-art">
        <LazyMotion features={domAnimation}>
          <Motion.svg
            viewBox="0 0 440 440"
            aria-hidden="true"
            initial={reduced ? false : { rotate: -14 }}
            animate={{ rotate: 0 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
          >
            <defs>
              <pattern id="screen" width="5" height="5" patternUnits="userSpaceOnUse">
                <circle cx="2.5" cy="2.5" r="1.15" fill="var(--ink)" />
              </pattern>
              <linearGradient id="fade" x2="0" y2="1">
                <stop stopColor="white" stopOpacity="0" />
                <stop offset="1" stopColor="white" />
              </linearGradient>
              <mask id="shade">
                <rect width="440" height="440" fill="url(#fade)" />
              </mask>
            </defs>
            <circle cx="220" cy="220" r="178" fill="var(--disc)" />
            <circle cx="220" cy="220" r="178" fill="url(#screen)" mask="url(#shade)" />
            <g fill="none" stroke="currentColor">
              <circle cx="220" cy="220" r="196" opacity=".55" />
              <circle cx="220" cy="220" r="206" strokeDasharray="1 7.09" strokeWidth="5" />
              <path d="M1 220h56m326 0h56M220 1v44" />
              <path d="M24 31h14m-7-7v14m371-7h14m-7-7v14" />
              <path d="M50 122A196 196 0 0 1 122 50M390 122A196 196 0 0 1 416 220" strokeWidth="4" />
            </g>
          </Motion.svg>
        </LazyMotion>
        <img src="/siddharth.png" width="691" height="1011" fetchPriority="high" alt={profile.name} />
      </div>
      <figcaption><MapPin aria-hidden="true" size={15} />{profile.location}</figcaption>
    </figure>
  )
}

export default function Hero() {
  const split = profile.name.lastIndexOf(' ') + 1
  return (
    <section className="wrap hero" id="hero" tabIndex={-1} aria-labelledby="name">
      <div className="intro">
        <p className="availability">{profile.availability}</p>
        <h1 id="name">
          {profile.name.slice(0, split)}
          <span className="surname">
            {profile.name.slice(split)}
            <svg viewBox="0 0 240 28" preserveAspectRatio="none" aria-hidden="true">
              <path pathLength="1" d="M5 20C62 4 187 2 234 6C192 7 130 11 68 23Q160 12 228 16" />
            </svg>
          </span>
          <span>.</span>
        </h1>
        <p className="headline">{profile.headline}</p>
        <p className="bio">{profile.bio}</p>
        <div className="actions">
          <Link className="button primary" to="/#projects">
            Explore my work <ArrowDownRight />
          </Link>
          <a className="button" href="/Siddharth_Sheth.pdf" target="_blank" rel="noopener noreferrer">
            <FileText aria-hidden="true" /> View résumé
            <span className="sr-only"> (PDF, opens in a new tab)</span>
          </a>
        </div>
        <Socials />
      </div>
      <Portrait />
    </section>
  )
}
