import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { projects } from '../assets/portfolioData.json'
import { Disclosure, Section } from './Shared'
import ProjectCard from './ProjectCard'

export default function ProjectsSection() {
  return (
    <Section id="projects" title="Selected Work">
      {projects
        .filter((p) => !p.archive)
        .map((p) => (
          <ProjectCard project={p} key={p.id} />
        ))}
      <Disclosure className="archive" name="archive" title="More projects">
        {projects
          .filter((p) => p.archive)
          .map((p) => (
            <Link key={p.id} id={'read-' + p.id} to={'/project/' + p.id}>
              {p.title}
              <span>{p.tech.join(' · ')}</span>
              <ArrowUpRight size={20} />
            </Link>
          ))}
      </Disclosure>
    </Section>
  )
}
