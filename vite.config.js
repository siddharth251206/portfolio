import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
import { portfolio } from './tools/schema.js'
import { saveHandler } from './tools/save.js'

const file = fileURLToPath(new URL('./src/assets/portfolioData.json', import.meta.url))
const base = 'https://siddharth-sheth.vercel.app'
const read = () => portfolio.parse(JSON.parse(readFileSync(file, 'utf8')))

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'local-portfolio-editor',
      apply: 'serve',
      configureServer(server) {
        server.middlewares.use(saveHandler(file))
      },
    },
    {
      name: 'portfolio-metadata',
      transformIndexHtml() {
        const { profile, contacts, education } = read()
        const person = {
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: profile.name,
          url: base + '/',
          image: base + '/siddharth.png',
          sameAs: [contacts.github, contacts.linkedin, contacts.leetcode],
          affiliation: { '@type': 'CollegeOrUniversity', name: education.school },
        }
        return [
          {
            tag: 'script',
            attrs: { type: 'application/ld+json' },
            children: JSON.stringify(person).replaceAll('<', '\\u003c'),
            injectTo: 'head',
          },
        ]
      },
      generateBundle() {
        const paths = ['/', ...read().projects.map((p) => '/project/' + p.id)]
        const urls = paths.map((path) => '<url><loc>' + base + path + '</loc></url>').join('\n')
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source:
            '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
            urls +
            '\n</urlset>',
        })
      },
    },
  ],
  server: {
    host: '127.0.0.1',
    fs: {
      deny: ['.env', '.env.*', '*.{crt,pem,local}', '**/.git/**', '**/.local-review/**', '**/output/**'],
    },
    watch: { ignored: ['**/.local-review/**', '**/output/**'] },
  },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
})
