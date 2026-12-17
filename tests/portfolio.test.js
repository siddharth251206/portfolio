import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { mkdtemp, writeFile, readFile, unlink, rmdir } from 'node:fs/promises'
import data from '../src/assets/portfolioData.json' with { type: 'json' }
import { saveHandler } from '../tools/save.js'
import { portfolio } from '../tools/schema.js'
import { migrate } from '../tools/migrate.js'

test('legacy imports preserve order, keep reviewed copy and accept V2 round trips', () => {
  const v1 = {
    hero: {},
    projects: [
      { id: 'skybuddy', demo: '#' },
      { id: 'mindsettler' },
      {
        id: 'custom',
        title: 'Custom',
        description: 'Other project',
        image: 'https://example.org/screenshot.png',
        tech: ['Go'],
      },
    ],
  }
  const candidate = migrate(v1, data)
  assert.deepEqual(
    candidate.projects.slice(-3).map((p) => p.id),
    ['skybuddy', 'mindsettler', 'custom'],
  )
  assert.equal(candidate.projects.at(-1).archive, true)
  assert.equal(candidate.projects.at(-1).gallery.length, 1)
  assert.equal(candidate.projects.at(-3).demo, undefined)
  assert.deepEqual(migrate(data, data), data)
})

test('V2 content keeps the eight original URLs and references valid', () => {
  const ids = portfolio.parse(data).projects.map((p) => p.id)
  for (const id of [
    'skybuddy',
    'mindsettler',
    'contentflow',
    'cricarena',
    'citybiz-directory',
    'my-portfolio',
    'mangrosafe',
    'traffic-simulator',
  ])
    assert.ok(ids.includes(id))
})

test('case studies offer two readings of a decision and only cite public project paths', () => {
  for (const p of data.projects.filter((p) => p.study)) {
    assert.ok(p.study.scenarios.length >= 2)
    if (p.study.source) assert.ok(p.github && p.study.source.startsWith(p.github + '/blob/'))
    if (p.status === 'In development') assert.equal(p.github, undefined)
  }
})

test('invalid CMS edits never pass validation', () => {
  for (const change of [
    (d) => d.projects.find((p) => p.study).study.scenarios.pop(),
    (d) => d.projects.push(d.projects[0]),
    (d) => (d.projects[0].id = '../index'),
    (d) => (d.projects[0].demo = '#'),
    (d) => (d.projects[0].github = 'javascript:alert(1)'),
    (d) => (d.projects[0].gallery = [{ src: 'https://example.org/image', alt: '' }]),
    (d) => (d.contacts.email = 'invalid'),
    (d) => (d.skills[0].items = [' ']),
    (d) => (d.leadership[0].project = 'missing'),
    (d) => (d.experience[0].workstreams = []),
    (d) => (d.profile.phone = 'unapproved'),
  ]) {
    const draft = structuredClone(data)
    change(draft)
    assert.equal(portfolio.safeParse(draft).success, false, String(change))
  }
})

test('save API enforces origin, path, content type, size and stable slugs, then persists reordered content', async (t) => {
  const folder = await mkdtemp(join(tmpdir(), 'portfolio-'))
  const file = join(folder, 'content.json')
  const original = JSON.stringify(data)
  await writeFile(file, original)
  const save = saveHandler(file)
  const server = createServer((req, res) => save(req, res, () => res.writeHead(404).end()))
  t.after(async () => {
    server.close()
    await unlink(file)
    await rmdir(folder)
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const origin = 'http://127.0.0.1:' + server.address().port
  const path = '/api/save-portfolio'
  const send = async (body, headers = {}, endpoint = path) =>
    (
      await fetch(origin + endpoint, {
        method: 'POST',
        headers: { origin, 'content-type': 'application/json', ...headers },
        body,
      })
    ).status
  assert.equal((await fetch(origin + path)).status, 405)
  assert.equal(await send(original, { origin: 'https://example.com' }), 403)
  assert.equal(await send(original, { 'content-type': 'text/plain' }), 415)
  assert.equal(await send(original, {}, path + '/other'), 404)
  assert.equal(await send('x'.repeat(270000)), 413)
  assert.equal(await send('{'), 400)
  assert.equal(await send('{}'), 400)
  const draft = structuredClone(data)
  draft.projects.pop()
  assert.equal(await send(JSON.stringify(draft)), 400)
  assert.equal(await readFile(file, 'utf8'), original)
  draft.projects = data.projects.toReversed()
  draft.experience[0].workstreams[0].details = 'Updated notes'
  assert.equal(await send(JSON.stringify(draft)), 200)
  assert.deepEqual(JSON.parse(await readFile(file, 'utf8')), draft)
})
