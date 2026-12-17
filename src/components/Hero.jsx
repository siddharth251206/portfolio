import { ArrowDownRight, FileText } from 'lucide-react'
import { Link } from 'react-router-dom'
import { LazyMotion, domAnimation, m as Motion, useReducedMotion } from 'framer-motion'
import { profile } from '../assets/portfolioData.json'
import { Socials } from './Shared'

function Portrait() {
  const reduced = useReducedMotion()
  return (
    <div className="portrait">
      <LazyMotion features={domAnimation}>
        <Motion.figure
          className="print"
          initial={reduced ? false : { rotate: 9, y: -15 }}
          animate={{ rotate: 5, y: 0 }}
          transition={{ type: 'spring', stiffness: 95, damping: 12 }}
          whileHover={reduced ? undefined : { rotate: 1, y: -5 }}
        >
          <div className="portrait-crop">
            <img
              src="/siddharth.png"
              width="691"
              height="1011"
              fetchPriority="high"
              alt={profile.name}
            />
            <svg className="rays" aria-hidden="true" viewBox="0 0 70 63">
              <path d="M4 40l25 9 M18 11q12 12 23 26 M51 5l5 23" />
            </svg>
          </div>
          <figcaption>
            {profile.location}
            <svg viewBox="0 0 100 32" aria-hidden="true">
              <path d="M2 20Q42 11 96 13Q32 17 19 26Q60 20 88 23" />
            </svg>
          </figcaption>
        </Motion.figure>
      </LazyMotion>
      <svg viewBox="0 0 69 82" className="spark" aria-hidden="true">
        <path d="M25 15Q25 40 4 43Q24 45 26 68Q28 46 46 42Q28 40 25 15ZM49 3Q48 16 38 18Q49 19 50 32Q51 20 62 17Q51 17 49 3Z" />
      </svg>
      <svg viewBox="0 0 200 160" className="plane" aria-hidden="true">
        <path className="trail" d="M196 100C126 168 26 129 63 88C92 55 113 147 69 130Q36 118 36 70" />
        <g>
          <path d="M4 36L95 4L50 79L39 53L23 68L24 46Z" fill="var(--paper)" />
          <path d="M24 46L95 4L39 53L23 68Z" fill="var(--disc)" />
        </g>
      </svg>
    </div>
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
