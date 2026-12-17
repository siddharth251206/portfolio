import { useState } from 'react'
import { Flow } from './Shared'

// A small floor plan for the article. The Android app uses a much finer bitmap.
const floor = [
  '###########',
  '#.........#',
  '#.#######.#',
  '#.........#',
  '###.###.###',
  '###.....###',
  '###########',
]

function findRoute(closed) {
  const start = [1, 3]
  const cost = ([x, y]) => Math.abs(9 - x) + Math.abs(3 - y)
  const frontier = [[start]]
  const visited = new Set()
  while (frontier.length) {
    frontier.sort((a, b) => a.length + cost(a.at(-1)) - b.length - cost(b.at(-1)))
    const path = frontier.shift()
    const [x, y] = path.at(-1)
    if (x === 9 && y === 3) return path
    const key = x + ',' + y
    if (visited.has(key)) continue
    visited.add(key)
    for (const [a, b] of [
      [x + 1, y],
      [x, y - 1],
      [x, y + 1],
      [x - 1, y],
    ]) {
      if (floor[b]?.[a] !== '.' || (closed && a === 5 && b === 3)) continue
      frontier.push([...path, [a, b]])
    }
  }
  return []
}

function RouteSketch({ closed }) {
  const points = findRoute(closed)
    .map(([x, y]) => [x * 32 + 16, y * 26 + 13].join(','))
    .join(' ')
  return (
    <svg className="route-sketch" viewBox="0 0 352 182" aria-hidden="true">
      {floor.map((row, y) =>
        Array.from(
          row,
          (value, x) =>
            value === '#' && (
              <rect
                key={x + '-' + y}
                x={x * 32 + 1}
                y={y * 26 + 1}
                width="30"
                height="24"
                rx="3"
                fill="var(--line)"
              />
            ),
        ),
      )}
      {closed && <path d="M168 83l16 16m-16 0 16-16" stroke="var(--ink)" strokeWidth="4" />}
      <polyline
        points={points}
        stroke="var(--accent)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength="1"
        fill="none"
        key={points}
      />
      <circle cx="48" cy="91" r="6" fill="var(--ink)" />
      <path d="M294 83l14 8-14 8z" fill="var(--accent)" />
    </svg>
  )
}

export default function StudyExample({ study, map }) {
  const [selected, setSelected] = useState(0)
  const example = study.scenarios[selected]
  return (
    <figure className="example graph">
      <figcaption>
        <span className="kicker">Interactive illustration</span>
        <h3>{study.example}</h3>
      </figcaption>
      <div className="choices" role="group" aria-label={study.example}>
        {study.scenarios.map((scenario, i) => (
          <button key={i} aria-pressed={selected === i} onClick={() => setSelected(i)}>
            {scenario.label}
          </button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        {map && <RouteSketch closed={selected === 1} />}
        <Flow steps={example.steps} key={selected} />
        <p>{example.note}</p>
      </div>
    </figure>
  )
}
