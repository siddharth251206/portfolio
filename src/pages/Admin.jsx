import { useState } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import SortableProjectItem from '../components/admin/SortableProjectItem'
import initial from '../assets/portfolioData.json'
import './admin.css'

const extras = {
  projects: { github: '', demo: '' },
  leadership: { project: '', url: '', label: '' },
  achievements: { project: '', secondary: false },
  study: { source: '' },
}
const labels = {
  id: 'ID',
  tech: 'Technology',
  next: 'Limitations or roadmap',
  url: 'Website',
  src: 'Image URL',
  alt: 'Image description',
  cgpa: 'CGPA',
  source: 'Public implementation URL',
}
const label = (k) => labels[k] || k[0].toUpperCase() + k.slice(1)
const updateAt = (items, i, value) => items.map((item, index) => (index === i ? value : item))

function Fields({ item, change, group, locked }) {
  const fields = {
    ...item,
    ...Object.fromEntries(Object.entries(extras[group] || {}).filter(([k]) => !(k in item))),
  }
  return (
    <div className="fields">
      {Object.entries(fields).map(([key, value]) => {
        function set(v) {
          const copy = { ...item, [key]: v }
          if (extras[group]?.[key] === '' && !v) delete copy[key]
          change(copy)
        }
        if (key === 'study')
          return (
            <fieldset key={key} className="nested">
              <legend>Case study</legend>
              <Fields item={value} group="study" change={set} />
              <button
                onClick={() => {
                  const copy = { ...item }
                  delete copy.study
                  change(copy)
                }}
              >
                Remove case study
              </button>
            </fieldset>
          )
        if (['workstreams', 'gallery', 'scenarios'].includes(key)) {
          const blank = {
            gallery: { src: '', alt: '' },
            workstreams: { title: '', summary: '', details: '' },
            scenarios: { label: '', steps: [], note: '' },
          }[key]
          return (
            <fieldset key={key}>
              <legend>{label(key)}</legend>
              {value.map((entry, i) => (
                <div key={i} className="nested">
                  <Fields item={entry} change={(v) => set(updateAt(value, i, v))} />
                  <button onClick={() => set(value.filter((_, n) => n !== i))}>Remove entry</button>
                </div>
              ))}
              <button onClick={() => set([...value, blank])}>Add entry</button>
            </fieldset>
          )
        }
        if (typeof value === 'boolean')
          return (
            <label key={key} className="flex items-center">
              <input type="checkbox" checked={value} onChange={(e) => set(e.target.checked)} />
              {label(key)}
            </label>
          )
        if (group === 'projects' && key === 'status')
          return (
            <label key={key}>
              Status
              <select value={value} onChange={(e) => set(e.target.value)}>
                {['Prototype', 'Shipped', 'In development'].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          )
        const list = Array.isArray(value)
        const props = {
          value: list ? value.join('\n') : value,
          onChange: (e) => set(list ? e.target.value.split('\n') : e.target.value),
        }
        return (
          <label key={key}>
            {label(key)}
            {list ? ' (one per line)' : ''}
            {list ||
            [
              'description',
              'summary',
              'details',
              'contribution',
              'result',
              'next',
              'decision',
              'bio',
              'interests',
              'constraint',
              'tradeoff',
              'lesson',
              'note',
            ].includes(key) ? (
              <textarea {...props} rows={list ? Math.max(3, value.length) : 4} />
            ) : (
              <input {...props} readOnly={key === 'id' && locked} />
            )}
          </label>
        )
      })}
      {group === 'projects' && !item.study && (
        <button
          onClick={() =>
            change({
              ...item,
              study: {
                question: '',
                constraint: '',
                tradeoff: '',
                lesson: '',
                example: '',
                scenarios: [],
              },
            })
          }
        >
          Add case study
        </button>
      )}
    </div>
  )
}

function Collection({ group, rows, change }) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const isProject = group === 'projects'
  const ids = rows.map((_, i) => 'row-' + i)
  function add() {
    const item = Object.fromEntries(
      Object.entries(initial[group][0]).map(([k, v]) => [
        k,
        Array.isArray(v) ? [] : typeof v === 'boolean' ? false : '',
      ]),
    )
    if (isProject) {
      item.status = 'Prototype'
      delete item.study
    }
    if (group === 'leadership') {
      delete item.label
      delete item.url
    }
    if (group === 'achievements') delete item.project
    change([...rows, item])
  }
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={({ active, over }) => {
        if (over) change(arrayMove(rows, ids.indexOf(active.id), ids.indexOf(over.id)))
      }}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        {rows.map((row, i) => {
          const name = row.title || row.organization || 'New entry'
          const locked =
            isProject &&
            initial.projects.some((p) => p.id === row.id) &&
            rows.filter((item) => item.id === row.id).length === 1
          return (
            <SortableProjectItem id={ids[i]} title={name} key={ids[i]}>
              <details className="grow min-w-0">
                <summary>{name}</summary>
                <Fields
                  item={row}
                  group={group}
                  change={(v) => change(updateAt(rows, i, v))}
                  locked={locked}
                />
                {!locked && (
                  <button onClick={() => change(rows.filter((_, n) => n !== i))}>Remove entry</button>
                )}
              </details>
            </SortableProjectItem>
          )
        })}
      </SortableContext>
      <button className="button" onClick={add}>
        Add entry
      </button>
    </DndContext>
  )
}

export default function Admin() {
  const [draft, setDraft] = useState(initial)
  const [group, setGroup] = useState('profile')
  const [feedback, setFeedback] = useState('')
  const [busy, setBusy] = useState(false)
  function change(value) {
    setDraft({ ...draft, [group]: value })
    setFeedback('Unsaved changes')
  }
  async function save() {
    setBusy(true)
    try {
      const response = await fetch('/api/save-portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      })
      const { message } = await response.json()
      setFeedback(message)
    } catch {
      setFeedback('Could not save. Check that the local Vite server is running.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="editor wrap">
      <h1>Local portfolio editor</h1>
      <p>
        Changes write to the local JSON file. Drag a handle or use Space and the arrow keys to reorder
        entries.
      </p>
      <div className="controls">
        <label>
          Section
          <select value={group} onChange={(e) => setGroup(e.target.value)}>
            {Object.keys(draft).map((key) => (
              <option key={key} value={key}>
                {label(key)}
              </option>
            ))}
          </select>
        </label>
        <button className="button primary" onClick={save} disabled={busy}>
          {busy ? 'Saving…' : 'Save changes'}
        </button>
        <a href="/" target="_blank" rel="noreferrer">
          Preview ↗
        </a>
        <p role="status">{feedback}</p>
      </div>
      <fieldset key={group} disabled={busy}>
        {Array.isArray(draft[group]) ? (
          <Collection group={group} rows={draft[group]} change={change} />
        ) : (
          <Fields item={draft[group]} change={change} group={group} />
        )}
      </fieldset>
    </main>
  )
}
