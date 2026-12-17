import { readFileSync, writeFileSync } from 'node:fs'
import { argv } from 'node:process'
import baseline from '../src/assets/portfolioData.json' with { type: 'json' }
import { migrate } from './migrate.js'

if (!argv[2]) throw new Error('Supply the path to a local JSON export')
const candidate = migrate(JSON.parse(readFileSync(argv[2], 'utf8')), baseline)
writeFileSync('migration.local', JSON.stringify(candidate, null, 2) + '\n', { flag: 'wx' })
console.log(
  'Review migration.local before copying changes. Replace any Review fields and verify gallery permissions.',
)
