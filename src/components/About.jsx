import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { about, education, leadership, achievements, contacts } from '../assets/portfolioData.json'
import { Disclosure, External, Section } from './Shared'

export function Leadership() {
  return (
    <Section id="leadership" title="Leadership & Community">
      {leadership.map((item) => (
        <article className="split row" key={item.id}>
          <div>
            <h3>{item.organization}</h3>
            <p className="role">{item.role}</p>
            <p className="meta">{item.dates}</p>
          </div>
          <div>
            <p>{item.description}</p>
            {item.project ? (
              <Link className="text-link" to={'/project/' + item.project}>
                {item.label}
                <ArrowUpRight size={16} />
              </Link>
            ) : (
              <External href={item.url}>{item.label}</External>
            )}
          </div>
        </article>
      ))}
    </Section>
  )
}

function Award({ award }) {
  return (
    <li className="award">
      <span className="meta">{award.dates}</span>
      <h3>
        {award.project ? (
          <Link to={'/project/' + award.project}>{award.title} ↗</Link>
        ) : award.id === 'leetcode' ? (
          <External href={contacts.leetcode}>{award.title}</External>
        ) : (
          award.title
        )}
      </h3>
      <p>{award.description}</p>
    </li>
  )
}

export function Achievements() {
  return (
    <Section id="achievements" title="Achievements & Recognition">
      <ul>
        {achievements
          .filter((a) => !a.secondary)
          .map((a) => (
            <Award key={a.id} award={a} />
          ))}
      </ul>
      <Disclosure className="archive" name="competition" title="Competition history">
        <ul>
          {achievements
            .filter((a) => a.secondary)
            .map((a) => (
              <Award key={a.id} award={a} />
            ))}
        </ul>
      </Disclosure>
    </Section>
  )
}

export function About() {
  return (
    <Section id="about" title="About & Education">
      <div className="about-grid">
        <div>
          {about.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <div className="inline-links">
            <Link className="text-link" to="/#skills">
              Technical skills ↑
            </Link>
            <Link className="text-link" to="/#achievements">
              Recognition ↑
            </Link>
          </div>
        </div>
        <div className="education">
          <p className="kicker">NIT Surat · SVNIT</p>
          <h3>{education.school}</h3>
          <p>{education.degree}</p>
          <p>
            {education.dates} · CGPA {education.cgpa}
          </p>
          <p className="meta">{education.location}</p>
          <p className="courses">{education.coursework.join(' · ')}</p>
        </div>
      </div>
    </Section>
  )
}
