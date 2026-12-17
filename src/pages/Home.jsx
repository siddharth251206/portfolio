import Hero from '../components/Hero'
import Experience from '../components/Experience'
import ProjectsSection from '../components/ProjectsSection'
import { About, Leadership, Achievements } from '../components/About'
import Skills from '../components/Skills'
import Footer from '../components/Footer'

export default function Home() {
  return (
    <main id="main" tabIndex={-1}>
      <Hero />
      <Experience />
      <ProjectsSection />
      <Leadership />
      <Skills />
      <Achievements />
      <About />
      <Footer />
    </main>
  )
}
