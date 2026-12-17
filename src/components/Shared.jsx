import { InkMark } from './Ink'
import { ArrowRight, ArrowUpRight, Github, Linkedin, Mail, CodeXml } from 'lucide-react'
import { contacts } from '../assets/portfolioData.json'
import { useState } from 'react'

const expanded = new Set()

export function Disclosure({ name, title, children, className }) {
  const [open, setOpen] = useState(() => expanded.has(name))
  function toggle(e) {
    const value = e.currentTarget.open
    if (value) expanded.add(name)
    else expanded.delete(name)
    setOpen(value)
  }
  return (
    <details className={className} open={open} onToggle={toggle}>
      <summary>{title}</summary>
      {children}
    </details>
  )
}

export function Section({ id, title, children }) {
  return (
    <section id={id} tabIndex={-1} aria-labelledby={id + '-heading'} className="wrap block-section">
      <h2 id={id + '-heading'}>
        <InkMark section={id} />
        {title}
      </h2>
      {children}
    </section>
  )
}

export function Socials({ full = false }) {
  return (
    <div className="socials">
      <a href={contacts.github}>
        <Github />
        GitHub
      </a>
      <a href={contacts.linkedin}>
        <Linkedin />
        LinkedIn
      </a>
      {full ? (
        <a href={contacts.leetcode}>
          <CodeXml />
          LeetCode
        </a>
      ) : (
        <a href={'mailto:' + contacts.email}>
          <Mail />
          Email
        </a>
      )}
    </div>
  )
}

export function Tags({ items }) {
  return (
    <ul className="tags">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

export function External({ href, children }) {
  return (
    href && (
      <a className="text-link" href={href} target="_blank" rel="noreferrer">
        {children}
        <ArrowUpRight size={16} />
      </a>
    )
  )
}

export function Flow({ steps }) {
  return (
    <ol className="flow">
      {steps.map((step, i) => (
        <li key={step}>
          {i > 0 && <ArrowRight size={20} />}
          {step}
        </li>
      ))}
    </ol>
  )
}
