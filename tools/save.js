import { readFile, writeFile, rename, unlink } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { Buffer } from 'node:buffer'
import { portfolio } from './schema.js'

const limit = 256 * 1024
const loopbacks = ['127.0.0.1', '::1', '::ffff:127.0.0.1']

export function saveHandler(file) {
  let busy = false
  return async function save(req, res, next) {
    if (req.url !== '/api/save-portfolio') return next()
    function reply(code, message) {
      res.writeHead(code, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ message }))
    }
    const { host, origin } = req.headers
    if (req.method !== 'POST') return reply(405, 'POST required')
    if (
      !loopbacks.includes(req.socket.remoteAddress) ||
      !/^(localhost|127\.0\.0\.1|\[::1\]):\d+$/.test(host) ||
      origin !== 'http://' + host
    )
      return reply(403, 'Local requests only')
    if (req.headers['content-type']?.split(';')[0] !== 'application/json')
      return reply(415, 'JSON required')
    if (Number(req.headers['content-length']) > limit) return reply(413, 'File too large')
    if (busy) return reply(409, 'Save already in progress')
    busy = true
    const temp = file + '.' + randomUUID() + '.tmp'
    try {
      const chunks = []
      let size = 0
      for await (const chunk of req) {
        size += chunk.length
        if (size > limit) return reply(413, 'File too large')
        chunks.push(chunk)
      }
      const result = portfolio.safeParse(JSON.parse(Buffer.concat(chunks).toString('utf8')))
      if (!result.success) {
        const issue = result.error.issues[0]
        return reply(400, issue.path.join('.') + ' — ' + issue.message)
      }
      const previous = JSON.parse(await readFile(file, 'utf8'))
      if (previous.projects.some((p) => !result.data.projects.some((item) => item.id === p.id)))
        return reply(400, 'Keep existing project IDs. Archive projects to preserve their links.')
      await writeFile(temp, JSON.stringify(result.data, null, 2) + '\n', { flag: 'wx' })
      await rename(temp, file)
      return reply(200, 'Saved locally')
    } catch (error) {
      if (error instanceof SyntaxError) return reply(400, 'Invalid JSON')
      await unlink(temp).catch(() => {})
      return reply(500, 'Save failed. Check the local file.')
    } finally {
      busy = false
    }
  }
}
