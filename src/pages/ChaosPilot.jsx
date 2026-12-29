import { External, Flow } from '../components/Shared'
import StudyExample from '../components/StudyExample'
import './chaospilot.css'

const laneSteps = [
  ['Prometheus', 'HTTP & dependency telemetry'],
  ['Go control plane', 'Detection', 'Incident correlation'],
  ['PostgreSQL', 'Incident history', 'Evidence snapshot'],
  ['Python · LangGraph', 'AI investigation', 'Cited proposal'],
  ['Go control plane', 'Policy', 'Operator approval', 'Recovery', 'Verification'],
]

function Architecture({ path }) {
  return (
    <figure className="cp-diagram graph">
      <figcaption className="kicker">Workload · request path</figcaption>
      <Flow steps={path} />
      <ol>
        {laneSteps.map(([service, ...steps]) => (
          <li key={steps[0]}>
            <strong>{service}</strong>
            <span>{steps.join(' → ')}</span>
          </li>
        ))}
      </ol>
      <p>
        The Go API coordinates the workflow. Only its executor can remove the managed fault. Prometheus
        supplies the next window of observations.
      </p>
    </figure>
  )
}

function Capture({ sandbox = false }) {
  const src = sandbox ? '/chaospilot-sandbox.png' : '/chaospilot-overview.png'
  return (
    <figure className="cp-capture">
      <a href={src} target="_blank" rel="noreferrer">
        <img
          src={src}
          width="1440"
          height={sandbox ? 940 : 900}
          loading={sandbox ? 'lazy' : 'eager'}
          alt={
            sandbox
              ? 'Chaos Playground showing a simulated one-second delay below the two-second timeout'
              : 'ChaosPilot Public Demo showing the archived experiment 019 and the order-to-payment path'
          }
        />
      </a>
      <figcaption>
        {sandbox
          ? 'Browser simulation · A delayed payment still meets the order deadline.'
          : 'Public Demo · Historical replay of a one-second payment delay.'}{' '}
        <a href={src} target="_blank" rel="noreferrer">
          Open {sandbox ? 'simulator' : 'overview'} at full size ↗
        </a>
      </figcaption>
    </figure>
  )
}

const trials = [
  ['022', 'Latency', '23.259 s', '67.988 s', '275 × 201'],
  ['023', 'Timeout', '28.388 s', '58.734 s', '242 × 201, 13 × 504'],
  ['024', 'Disconnect', '21.726 s', '67.618 s', '264 × 201, 48 × 502'],
]

function Experiments({ project }) {
  const run = (id) => project.github + '/tree/main/evidence/experiment-' + id
  return (
    <>
      <h2>Removing the fault took milliseconds. Proving recovery took a minute.</h2>
      <p>{project.result}</p>
      <ol className="cp-timeline">
        <li>
          <strong>24.798 s</strong>From the end of fault injection to detection. Estimated HTTP p95
          reached about 1.36 seconds.
        </li>
        <li>
          <strong>3.640 s</strong>Gemini investigated the frozen evidence. The policy allowed a proposal,
          but execution still required operator approval.
        </li>
        <li>
          <strong>19.847 ms</strong>After approval, the actuator removed the managed latency fault from
          Toxiproxy.
        </li>
        <li>
          <strong>70.275 s</strong>Verification ignored 12 early observations and accepted three
          consecutive healthy ones. Estimated HTTP p95 was back to 2.48 ms.
        </li>
      </ol>
      <p>
        A successful action tells us the proxy changed. Anomaly clearance tells us a rule stopped firing.
        Verification requires a clean rolling window after the action. Only then did the control plane
        mark the incident resolved.
      </p>
      <External href={run('019')}>Experiment 019 · recovery evidence</External>

      <h2>What the investigator got wrong</h2>
      <p>
        In experiment 020, automatic dispatch finished 7.156 seconds after confirmation, with no manual
        trigger. Both citations matched. The model correctly located the order-to-payment call but
        confused time spent waiting on the dependency with time spent inside the payment service.
      </p>
      <p>
        The dependency p95 was 1.364 seconds. The payment service’s internal p95 was just 0.95
        milliseconds. That gap mattered. The model missed the proxy delay, and no recovery action ran.
      </p>
      <External href={run('020')}>Experiment 020 · investigation evidence</External>

      <h2>Three faults, three different signals</h2>
      <p>
        Each row is one controlled trial with verified cleanup. Detection starts at the end of injection.
        Clearance starts at fault removal and ends when all affected rules clear.
      </p>
      <table className="cp-comparison">
        <caption>Live lab runs · Open a scenario for the archived evidence.</caption>
        <thead>
          <tr>
            <th scope="col">Scenario</th>
            <th scope="col">First alert</th>
            <th scope="col">Clearance</th>
            <th scope="col">HTTP counts</th>
          </tr>
        </thead>
        <tbody>
          {trials.map(([id, name, detect, clear, counts]) => (
            <tr key={id}>
              <th scope="row">
                <a href={run(id)}>
                  {id} · {name}
                </a>
              </th>
              <td>{detect}</td>
              <td>{clear}</td>
              <td>{counts}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        The overview screenshot shows an earlier 023 run that failed its baseline check. On the
        successful retry, the 5xx rule fired at 33.390 seconds, about five seconds after the latency
        rule. Both signals joined one incident. The 504 and 502 responses were HTTP errors. Neither run
        recorded transport errors.
      </p>
      <StudyExample study={project.study} />
    </>
  )
}

export default function ChaosPilot({ project: p }) {
  return (
    <div className="cp-story">
      <Capture />
      <dl className="cp-outcomes">
        <div>
          <dt>Orders succeeded despite a latency breach · 022</dt>
          <dd>275 / 275</dd>
        </div>
        <div>
          <dt>Incident from two timeout signals · 023</dt>
          <dd>1</dd>
        </div>
        <div>
          <dt>Injection to verified resolution · 019</dt>
          <dd>155.29 s</dd>
        </div>
      </dl>
      <h2>{p.study.question}</h2>
      <p>{p.study.constraint}</p>
      <p>{p.decision}</p>
      <h2>Following a single order</h2>
      <p>{p.contribution}</p>
      <Architecture path={p.flow} />
      <h2>Who gets to act?</h2>
      <p>
        Go decides when a signal crosses a threshold. The investigator proposes an explanation. An
        operator decides whether an allowed action should run.
      </p>
      <details>
        <summary>Detection and incident history</summary>
        <p>
          Prometheus collects HTTP and dependency latency histograms. Go checks rolling 60-second windows
          for p95 latency and the fraction of HTTP responses with 5xx errors. Three consecutive breaches
          open an anomaly. Three healthy readings clear it. This hysteresis prevents a single spike from
          repeatedly opening and closing an alert. Stale or missing telemetry cannot count as healthy.
        </p>
        <p>{p.study.tradeoff}</p>
        <p>
          Concurrent rules for the same service can join one incident. PostgreSQL transactions serialize
          competing updates, handle duplicate events idempotently and append audit events. On startup the
          control plane reconciles persisted state so an interrupted process keeps its history.
        </p>
      </details>
      <details>
        <summary>What the AI can actually see</summary>
        <p>
          When enabled, automatic dispatch saves an investigation job alongside the anomaly. The worker
          anchors historical telemetry to confirmation time and freezes the evidence with a SHA-256
          digest. Later observations cannot leak into the original diagnosis.
        </p>
        <p>
          A bounded Python workflow in LangGraph asks Gemini for a structured root-cause proposal. It
          checks the JSON schema and cited values against the snapshot. A matching citation can still
          support a mistaken interpretation.
        </p>
        <p>
          Call budgets, cooldowns and timeouts bound model use. A failed or uncertain call cannot
          authorize an action. Retrying needs explicit authorization and creates a linked revision so the
          earlier reasoning remains available.
        </p>
      </details>
      <details>
        <summary>How recovery stays inside the lab</summary>
        <p>
          The investigator has no actuator credentials. Go rejects actions unless both the target and
          action are allowlisted and the cooldown, rate and blast-radius checks pass. Missing evidence
          blocks execution. A policy decision alone grants no permission.
        </p>
        <p>
          Go consumes a single-use operator approval and records authorization transactionally. An
          execution lease limits who can act. The only verified actuator removes a specific managed
          Toxiproxy latency fault. Automatic dispatch, recovery and the actuator ship disabled by
          default.
        </p>
      </details>

      <Experiments project={p} />
      <h2>One console, two modes</h2>
      <p>
        <strong>Public Demo</strong> runs in the browser without keys, a database or backend services.
        Adjust latency, thresholds and hysteresis in the simulator. The Reliability Academy connects
        exercises to the architecture explorer, historical replays, run comparisons and a guided
        investigation and recovery walkthrough.
      </p>
      <Capture sandbox />
      <p>
        <strong>Local Lab</strong> reads the Go API and Prometheus to show live metrics, service
        topology, incident history, evidence, investigations and recovery records. The console is
        read-only. A separate CLI runner injects real faults in the local stack.
      </p>
      <h2>Release checks and limits</h2>
      <p>
        All seven services were healthy at the v1.0 check. The runner completed all three allowlisted
        scenarios against the live lab. These individual trials do not establish mean detection or
        recovery times.
      </p>
      <details>
        <summary>Regression, replay and live integration checks</summary>
        <ul>
          <li>
            30 Go packages passed unit and race checks. All 72 Python tests passed across the
            investigator (50) and runner (22).
          </li>
          <li>42 frontend tests passed. All 13 versioned JSON schemas validated.</li>
          <li>Server-rendering checks passed for 13/13 Demo routes and 10/10 live Lab routes.</li>
          <li>183 finite measurements across 14 archived replays and 58 stages matched the evidence.</li>
          <li>
            npm audit reported zero known vulnerabilities at the release check. Its coverage depends on
            published advisories.
          </li>
        </ul>
        <External href={p.github + '/blob/main/RELEASE_CHECKLIST_V1.md'}>Release checklist</External>
      </details>
      <p>
        {p.study.lesson} Toxiproxy has no atomic compare-and-swap operation, so an external change can
        still occur between checking a fault and removing it.
      </p>
      <p>{p.next}</p>
      <p>
        The lab demonstrates how to investigate a failure and verify an operator-approved intervention
        while keeping execution authority out of the model.
      </p>
      <div className="inline-links">
        <External href={p.github}>GitHub repository</External>
        <External href={p.github + '/blob/main/ENGINEERING_EVIDENCE.md'}>Engineering evidence</External>
      </div>
    </div>
  )
}
