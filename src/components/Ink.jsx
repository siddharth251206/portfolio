import {
  BriefcaseBusiness,
  BookOpen,
  UsersRound,
  Braces,
  Trophy,
  GraduationCap,
  Send,
} from 'lucide-react'
import { useEffect, useRef } from 'react'

const icons = {
  experience: BriefcaseBusiness,
  projects: BookOpen,
  leadership: UsersRound,
  skills: Braces,
  achievements: Trophy,
  about: GraduationCap,
  contact: Send,
}

export function InkMark({ section }) {
  const Icon = icons[section]
  const mark = useRef(null)
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          entry.target.classList.add('drawn')
          observer.disconnect()
        }
    })
    observer.observe(mark.current)
    return () => observer.disconnect()
  }, [])
  return (
    <span ref={mark} className="ink-mark" aria-hidden="true">
      <Icon strokeWidth={1.9} />
      <svg viewBox="0 0 60 60">
        <path pathLength="1" d="M47 7C23 -3 -2 16 4 38C11 63 51 58 56 30C59 7 31 -1 14 14" />
      </svg>
    </span>
  )
}
