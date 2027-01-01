// Adds the page view counter to every built HTML page, once, just before </head>.
// It edits dist only, so the committed pages in public/ stay the same.
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { counterTag } from './analytics.mjs'

const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const tag = counterTag()
const files = (await readdir(dist, { recursive: true })).filter(name => name.endsWith('.html'))

if (tag) {
  for (const name of files) {
    const path = join(dist, name)
    const html = await readFile(path, 'utf8')
    if (html.includes('data-goatcounter=')) throw new Error(`${name} already has a counter`)
    if (html.split('</head>').length !== 2) throw new Error(`${name} needs exactly one </head>`)
    await writeFile(path, html.replace('</head>', `  ${tag}\n</head>`))
  }
}
console.log(tag ? `Page view counter added to ${files.length} pages.` : 'Page view counter is off: no GoatCounter code is set.')
