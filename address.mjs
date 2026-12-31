/**
 * Vercel runs this each time it puts the site up. A host that only copies files takes no notice of it.
 *
 * The site has its own address written into it: in the links people send, the share pictures and the page list for search engines.
 * This makes a copy in site/ that says the address Vercel is serving. It's nearly always the one the site was built for, and then nothing changes.
 * Give the project another address in Vercel, press Redeploy, and everything points at that one. Nothing needs building again.
 */
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { brotliCompressSync } from 'node:zlib'
import { stamp } from './stamp.mjs'

const here = readFileSync('sitemap.xml', 'utf8').match(/<loc>([^<]+)</)[1]
/** Vercel gives the name by itself, like twigbot.app. If there's a https:// on it or a slash after it, those go. If what's left isn't a name, it isn't used. */
const given = (process.env.VERCEL_PROJECT_PRODUCTION_URL ?? '').trim(), host = given.toLowerCase().replace(/^https?:\/\//, '').replace(/[/?#].*$/, ''), good = /^(?:[a-z0-9-]+\.)+[a-z][a-z0-9-]+$/.test(host)
const there = good ? `https://${host}/` : here
const skip = new Set(['site', 'vercel.json', 'address.mjs', 'stamp.mjs', 'README.md', 'CNAME', '.git', '.vercel', '.nojekyll'])

/**
 * The address any way it's written: in full, without the https://, and printed on a page with places it may wrap. One go over each file, and only where the
 * whole name is ours. www.twigbot.app has twigbot.app in it, so doing it a second time would make www.www.twigbot.app.
 */
const bare = (a) => a.slice('https://'.length), printed = (a) => bare(a).replaceAll('/', '/<wbr>')
const ours = new RegExp(`(?<![\\w.@-])${bare(here).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replaceAll('/', '/(?:<wbr>)?')}`, 'g')
const moved = (text) => text.replace(ours, (found) => (found.includes('<wbr>') ? printed(there) : bare(there)))

rmSync('site', { recursive: true, force: true })
for (const name of readdirSync('.')) if (!skip.has(name)) cpSync(name, join('site', name), { recursive: true })

const words = new Set(['.html', '.js', '.css', '.json', '.txt', '.xml', '.webmanifest', '.svg'])
let files = 0
if (there !== here) for (const f of readdirSync('site', { recursive: true, withFileTypes: true })) {
  if (!f.isFile() || !words.has(extname(f.name))) continue
  const at = join(f.parentPath, f.name), was = readFileSync(at, 'utf8')
  let now = moved(was)
  // "Page not found" can turn up at any depth, so its links start from the top.
  if (f.name === '404.html') for (const c of ['"', "'", '(']) now = now.replaceAll(c + new URL(here).pathname, c + new URL(there).pathname)
  if (now !== was) { writeFileSync(at, now); files++ }
}
// The app checks its own files by what's in them, and some of them have just changed.
stamp(join('site', 'play'))
// One file that's squeezed as far as it goes before it's put up, and sent as it is (vercel.json). Nothing uses it: it's there to see whether the host leaves it alone.
mkdirSync(join('site', 'probe'), { recursive: true }); writeFileSync(join('site', 'probe', 'squeezed.js'), brotliCompressSync(readFileSync(join('site', 'play', 'watch.worker.js'))))
if (!good) console.log(`Vercel gave ${given ? `“${given}”, which isn’t an address` : 'no address'}, so links go to ${here} as they were built. If that's wrong, turn on "Automatically expose System Environment Variables" in the project settings, then redeploy.`)
else console.log(there === here ? `The site was built for ${here} and that's where it is. Nothing to change.` : `The site now says ${there} in ${files} files.`)
