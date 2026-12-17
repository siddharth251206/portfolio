import { z } from 'zod'

const text = z.string().trim().min(1).max(3000)
const id = text.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use a lowercase URL slug')
const url = z.url({ protocol: /^https$/ }).refine((s) => {
  if (!URL.canParse(s)) return false
  const link = new URL(s)
  return !link.username && !link.password
}, 'Use a public HTTPS address without credentials')
const unique = (items) => new Set(items).size === items.length
const list = z.array(text).min(1).refine(unique, 'Remove duplicates')
const records = (shape) =>
  z
    .array(z.strictObject({ id, ...shape }))
    .min(1)
    .refine((rows) => unique(rows.map((row) => row.id)), 'IDs must be unique')

export const portfolio = z
  .strictObject({
    profile: z.strictObject({
      name: text,
      headline: text,
      bio: text,
      location: text,
      availability: text,
      interests: text,
    }),
    education: z.strictObject({
      school: text,
      degree: text,
      dates: text,
      location: text,
      cgpa: text,
      coursework: list,
    }),
    about: z.strictObject({ paragraphs: list }),
    contacts: z.strictObject({ email: z.email(), github: url, linkedin: url, leetcode: url }),
    experience: records({
      organization: text,
      role: text,
      dates: text,
      location: text,
      status: text,
      summary: text,
      workstreams: z.array(z.strictObject({ title: text, summary: text, details: text })).min(1),
      tech: list,
    }),
    leadership: records({
      organization: text,
      role: text,
      dates: text,
      description: text,
      url: url.optional(),
      label: text.optional(),
      project: id.optional(),
    }),
    skills: records({ title: text, items: list }),
    achievements: records({
      title: text,
      dates: text,
      description: text,
      project: id.optional(),
      secondary: z.boolean().optional(),
    }),
    projects: records({
      title: text,
      category: text,
      status: z.enum(['Shipped', 'Prototype', 'In development']),
      role: text,
      dates: text,
      archive: z.boolean(),
      tech: list,
      description: text,
      decision: text,
      flow: list,
      contribution: text,
      result: text,
      next: text,
      github: url.optional(),
      demo: url.optional(),
      study: z
        .strictObject({
          question: text,
          constraint: text,
          tradeoff: text,
          lesson: text,
          example: text,
          scenarios: z.array(z.strictObject({ label: text, steps: list, note: text })).min(2),
          source: url.optional(),
        })
        .optional(),
      gallery: z.array(z.strictObject({ src: url, alt: text })),
    }),
  })
  .superRefine((data, ctx) => {
    const ids = data.projects.map((p) => p.id)
    const problem = (path, message) => ctx.addIssue({ code: 'custom', path, message })
    for (const group of ['leadership', 'achievements']) {
      data[group].forEach(({ project, url, label }, i) => {
        if (project && !ids.includes(project)) problem([group, i, 'project'], 'Unknown project ID')
        if (group === 'leadership' && (Boolean(project || url) !== Boolean(label) || (url && project)))
          problem([group, i], 'Supply a link label and either a URL or project ID')
      })
    }
    if (data.projects.every((p) => p.archive)) problem(['projects'], 'Select at least one project')
    const reserved = [
      'main',
      'navigation',
      'name',
      'hero',
      'experience',
      'projects',
      'leadership',
      'skills',
      'achievements',
      'about',
      'contact',
    ]
    if (data.experience.some((e) => reserved.includes(e.id)))
      problem(['experience'], 'Reserved section ID')
  })
