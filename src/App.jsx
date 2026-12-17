import { lazy, Suspense, useLayoutEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import ProjectDetail from './pages/ProjectDetail'
import data from './assets/portfolioData.json'

const Admin = import.meta.env.DEV ? lazy(() => import('./pages/Admin')) : null
const positions = new Map()
history.scrollRestoration = 'manual'

function Site() {
  const { key, hash, pathname } = useLocation()
  const action = useNavigationType()
  const admin = Admin && pathname === '/admin'
  useLayoutEffect(() => {
    const id = hash.slice(1)
    const target = document.getElementById({ work: 'projects', home: 'hero' }[id] || id)
    const project = data.projects.find((p) => pathname === '/project/' + p.id)
    const home = pathname === '/'
    const title = project
      ? project.title + ' · ' + data.profile.name
      : home
        ? data.profile.name + ' — Software Engineering · NIT Surat'
        : (admin ? 'Local editor' : 'Page not found') + ' · ' + data.profile.name
    document.title = title
    const description = project?.description || data.profile.bio
    document.querySelector('[name=description]').content = description
    const url = new URL(project ? pathname : '/', 'https://siddharth-sheth.vercel.app').href
    document.querySelector('link[rel=canonical]').href = url
    for (const [field, value] of Object.entries({ title, description, url })) {
      document.querySelector('[property="og:' + field + '"]').content = value
    }
    document.querySelector('[name=robots]').content = home || project ? 'index,follow' : 'noindex'
    let cancelled = false
    const stopAlignment = () => {
      cancelled = true
    }
    if (action === 'POP' && positions.has(key)) {
      const { y, focus } = positions.get(key)
      document.getElementById(focus)?.focus({ preventScroll: true })
      window.scrollTo(0, y)
    } else {
      if (target) {
        target.scrollIntoView()
        // Local web fonts can reflow earlier sections on a cold deep link.
        // Respect any intentional scrolling while the fonts are in flight.
        document.fonts.ready.then(() => {
          if (!cancelled) target.scrollIntoView()
        })
      } else window.scrollTo(0, 0)
      if (hash || action !== 'POP')
        (target || document.querySelector('main'))?.focus({ preventScroll: true })
    }
    // Route cleanup runs after React has removed the long homepage and the
    // browser has already clamped its scroll offset to the shorter article.
    function remember() {
      positions.set(key, { y: window.scrollY, focus: document.activeElement?.id })
      if (positions.size > 100) positions.delete(positions.keys().next().value)
    }
    remember()
    const interrupts = ['wheel', 'touchstart', 'pointerdown', 'keydown']
    interrupts.forEach((type) => window.addEventListener(type, stopAlignment, { passive: true }))
    window.addEventListener('scroll', remember)
    document.addEventListener('click', remember, true)
    return () => {
      stopAlignment()
      interrupts.forEach((type) => window.removeEventListener(type, stopAlignment))
      window.removeEventListener('scroll', remember)
      document.removeEventListener('click', remember, true)
    }
  }, [key, hash, pathname, action, admin])
  return (
    <>
      {!admin && (
        <>
          <a className="skip" href="#main">
            Skip to content
          </a>
          <Navbar />
        </>
      )}
      <Routes>
        <Route index element={<Home />} />
        <Route path="project/:id" element={<ProjectDetail />} />
        {Admin && (
          <Route
            path="admin"
            element={
              <Suspense fallback="Opening editor…">
                <Admin />
              </Suspense>
            }
          />
        )}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Site />
    </BrowserRouter>
  )
}
