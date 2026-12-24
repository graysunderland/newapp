/**
 * Vercel runs this each time it puts the site up. GitHub Pages ignores it.
 *
 * The site has its own address written into it: in the links people send, the share pictures and the page list for search engines.
 * This makes a copy in site/ with that address swapped for the one Vercel is serving. Add a domain in Vercel, press Redeploy,
 * and everything points at the new one. Nothing needs building again.
 */
import { cpSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { stamp } from './stamp.mjs'

const here = readFileSync('sitemap.xml', 'utf8').match(/<loc>([^<]+)</)[1]
const host = (process.env.VERCEL_PROJECT_PRODUCTION_URL ?? '').trim()
const there = host ? `https://${host}/` : here
const skip = new Set(['site', 'vercel.json', 'address.mjs', 'stamp.mjs', 'README.md', 'CNAME', '.git', '.vercel', '.nojekyll'])

/** The address as it is printed on a page, with places it may wrap. */
const broken = (a) => a.slice(8).replaceAll('/', '/<wbr>')

rmSync('site', { recursive: true, force: true })
for (const name of readdirSync('.')) if (!skip.has(name)) cpSync(name, join('site', name), { recursive: true })

const words = new Set(['.html', '.js', '.css', '.json', '.txt', '.xml', '.webmanifest', '.svg'])
let files = 0
for (const f of readdirSync('site', { recursive: true, withFileTypes: true })) {
  if (!f.isFile() || !words.has(extname(f.name))) continue
  const at = join(f.parentPath, f.name), was = readFileSync(at, 'utf8')
  let now = was.replaceAll(here, there).replaceAll(here.slice(8), there.slice(8)).replaceAll(broken(here), broken(there))
  // "Page not found" can turn up at any depth, so its links start from the top.
  if (f.name === '404.html') for (const c of ['"', "'", '(']) now = now.replaceAll(c + new URL(here).pathname, c + new URL(there).pathname)
  if (now !== was) { writeFileSync(at, now); files++ }
}
// The app checks its own files by what's in them, and some of them have just changed.
stamp(join('site', 'play'))
console.log(host ? `The site now says ${there} in ${files} files.` : 'Vercel gave no address, so links still go to ' + here + ' Turn on "Automatically expose System Environment Variables" in the project settings, then redeploy.')
