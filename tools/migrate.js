import { portfolio } from './schema.js'

// Use the checked-in V2 data as the editorial baseline. Older bios, Markdown,
// rankings and demo URLs have not passed the same publication review.
export function migrate(input, baseline) {
  if (input.profile) return portfolio.parse(input)
  if (!input.hero || !Array.isArray(input.projects))
    throw new Error('Expected a V1 or V2 portfolio export')
  const seen = new Set()
  const existing = new Map(baseline.projects.map((row) => [row.id, row]))
  const projects = input.projects.map((old) => {
    if (seen.has(old.id)) throw new Error('Duplicate project ID in V1 export')
    seen.add(old.id)
    if (existing.has(old.id)) return existing.get(old.id)
    const gallery = [...new Set([old.image, ...(old.gallery || [])].filter((src) => src && src !== '#'))]
    return {
      id: old.id,
      title: old.title,
      category: 'Archive',
      archive: true,
      status: 'Prototype',
      dates: 'Review date',
      role: 'Review role',
      tech: old.tech,
      description: old.description,
      decision: 'Review decision',
      flow: ['Review architecture'],
      contribution: 'Review contribution',
      result: 'Review outcome',
      next: 'Review limitations',
      gallery: gallery.map((src, i) => ({ src, alt: old.title + ' image ' + (i + 1) })),
    }
  })
  const additions = baseline.projects.filter((row) => !seen.has(row.id))
  return portfolio.parse({ ...baseline, projects: [...additions, ...projects] })
}
