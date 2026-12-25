// Copie app/ dans dist/ et date le cache hors ligne : chaque changement de contenu donne une nouvelle version.
import { cpSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const h = createHash('sha1')
for (const f of readdirSync('app', { recursive: true, withFileTypes: true }).filter((x) => x.isFile()).map((x) => `${x.parentPath ?? x.path}/${x.name}`).sort()) h.update(f).update(readFileSync(f))
const version = h.digest('hex').slice(0, 8)
cpSync('app', 'dist', { recursive: true })
writeFileSync('dist/sw.js', readFileSync('app/sw.js', 'utf8').replace('VERSION', version))
console.log('dist/ prêt, version', version)
