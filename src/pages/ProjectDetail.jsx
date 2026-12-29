import { useState } from 'react'
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { projects } from '../assets/portfolioData.json'
import { External, Flow, Tags } from '../components/Shared'
import StudyExample from '../components/StudyExample'
import { ProjectLinks, Screenshot } from '../components/ProjectCard'
import ChaosPilot from './ChaosPilot'
import NotFound from './NotFound'

function Gallery({ images }) {
  const [index, setIndex] = useState(0)
  function change(by) {
    setIndex((i) => (i + by + images.length) % images.length)
  }
  const image = images[index]
  return (
    <figure className="gallery" aria-label="Project gallery">
      <a href={image.src} target="_blank" rel="noreferrer" title="Open full image">
        <Screenshot key={image.src} image={image} />
      </a>
      <figcaption>
        {images.length > 1 && (
          <button className="circle" aria-label="Previous image" onClick={() => change(-1)}>
            <ChevronLeft />
          </button>
        )}
        <span aria-live="polite">
          {index + 1} / {images.length} · {image.alt}
        </span>
        {images.length > 1 && (
          <button className="circle" aria-label="Next image" onClick={() => change(1)}>
            <ChevronRight />
          </button>
        )}
      </figcaption>
    </figure>
  )
}

export default function ProjectDetail() {
  const { id } = useParams()
  const p = projects.find((item) => item.id === id)
  if (!p) return <NotFound />
  const building = p.status === 'In development'
  const study = p.study
  return (
    <main id="main" tabIndex={-1} className="wrap detail">
      <Link className="text-link" to="/#projects">
        <ArrowLeft size={18} />
        Back to work
      </Link>
      <article>
        <p className="kicker">
          {p.status} · {p.dates}
        </p>
        <h1>{p.title}</h1>
        <p className="role">
          {p.role} · {p.category}
        </p>
        <p className="lead">{p.description}</p>
        <Tags items={p.tech} />
        <ProjectLinks project={p} detail />
        {id === 'chaospilot' ? (
          <ChaosPilot project={p} />
        ) : (
          <>
            {study && (
              <div className="opening">
                <h2>{study.question}</h2>
                <p>{study.constraint}</p>
              </div>
            )}
            <h2>{building ? 'Built so far' : 'My contribution'}</h2>
            <p>{p.contribution}</p>
            <h2>{building ? 'Simulated request path' : 'How it works'}</h2>
            <p>{p.decision}</p>
            {study ? (
              <>
                <p>{study.tradeoff}</p>
                {study.source && <External href={study.source}>Inspect the implementation</External>}
                <StudyExample key={id} study={study} map={id === 'skybuddy'} />
                <h2>{building ? 'Before automating recovery' : 'The tradeoff'}</h2>
                <p>{study.lesson}</p>
              </>
            ) : (
              <Flow steps={p.flow} />
            )}
            {p.gallery.length > 0 && <Gallery images={p.gallery} key={id} />}
            <h2>{building ? 'Test coverage' : 'Outcome'}</h2>
            <p>{p.result}</p>
            <h2>{building ? 'Roadmap' : 'Limitations & next steps'}</h2>
            <p>{p.next}</p>
          </>
        )}
      </article>
      <Link className="text-link" to="/#projects">
        <ArrowLeft size={18} />
        Back to work
      </Link>
    </main>
  )
}
