import { experience } from '../assets/portfolioData.json'
import { Disclosure, Section, Tags } from './Shared'

export default function Experience() {
  return (
    <Section id="experience" title="Professional Experience">
      <div className="timeline">
        {experience.map((job) => (
          <article className="split job" id={job.id} key={job.id}>
            <div>
              <h3>{job.organization}</h3>
              <p className="role">{job.role}</p>
              <p className="meta">
                {job.dates} · {job.location}
              </p>
              {job.id === 'fillmore' && <p className="kicker">{job.status}</p>}
            </div>
            <div>
              <p>{job.summary}</p>
              <ul className="contributions">
                {job.workstreams.map((stream) => (
                  <li key={stream.title}>
                    <strong>{stream.title}.</strong> {stream.summary}
                  </li>
                ))}
              </ul>
              <Disclosure name={job.id} title="Engineering notes">
                {job.workstreams.map((stream) => (
                  <p key={stream.title}>{stream.details}</p>
                ))}
                <Tags items={job.tech} />
              </Disclosure>
            </div>
          </article>
        ))}
      </div>
    </Section>
  )
}
