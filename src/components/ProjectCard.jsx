import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { External, Tags } from './Shared'

export function ProjectLinks({ project, detail = false }) {
  if (detail && !project.github && !project.demo) return null
  return (
    <div className="inline-links">
      {!detail && (
        <Link className="text-link" id={'read-' + project.id} to={'/project/' + project.id}>
          {project.status === 'In development'
            ? 'Development notes'
            : project.study
              ? 'Read case study'
              : 'Project details'}
          <ArrowRight size={17} />
        </Link>
      )}
      <External href={project.github}>GitHub</External>
      <External href={project.demo}>Live site</External>
    </div>
  )
}

export function Screenshot({ image, ...props }) {
  return (
    <img
      loading="lazy"
      decoding="async"
      src={image.src.replace('/upload/', '/upload/f_auto,q_auto,w_1280,c_limit/')}
      alt={image.alt}
      onError={(e) => {
        if (e.currentTarget.src !== image.src) e.currentTarget.src = image.src
      }}
      {...props}
    />
  )
}

export default function ProjectCard({ project: p }) {
  const building = p.status === 'In development'
  return (
    <article className={'project ' + (building ? 'building' : '')}>
      {p.id === 'chaospilot' ? (
        <Link to="/project/chaospilot" className="cp-preview">
          <img
            src="/chaospilot-overview.png"
            width="1440"
            height="900"
            loading="lazy"
            alt="ChaosPilot Public Demo overview"
          />
          <span>Public Demo · historical replay</span>
        </Link>
      ) : (
        p.gallery[0] && (
          <Link to={'/project/' + p.id} aria-label={'View ' + p.title} className="cover">
            <Screenshot image={p.gallery[0]} />
          </Link>
        )
      )}
      <div>
        <p className="kicker">{building ? 'Currently building' : p.category}</p>
        <h3>{p.title}</h3>
        <p className="meta">
          {p.role} · {p.dates}
        </p>
        <p>
          {p.description} {p.decision}
        </p>
        <Tags items={p.tech} />
        <ProjectLinks project={p} />
      </div>
    </article>
  )
}
