/**
 * Names every file of the app by what's in it, and gives the worker that keeps the app on the phone (play/sw.js) the list. The site's build runs it last, and
 * address.mjs runs it again if it has changed an address inside one of them. Run it twice and nothing changes.
 *
 *   play/index.html   asks for each file as app.js?v=1a2b3c4d5e, the start of its fingerprint, and carries the list for the ones the script asks for later.
 *   play/sw.js        its first line is the same list with the page in it, so what comes back can be checked before it's kept.
 *
 * One entry is [name, SHA-256, bytes, bytes when it's sent squashed, 1 if it's part of its eyes].
 */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, posix, relative, sep } from 'node:path'
import { gzipSync } from 'node:zlib'

const print = (b) => createHash('sha256').update(b).digest('hex')
/** Big, and only for the camera. A phone keeps them once somebody has used it, or asked for them. */
const EYES = /^(?:tracker\/|watch\.worker\.js$)/
/** The first game has a life of its own, and nobody needs a licence to open the app. */
const NOT = /^(?:old\/|sw\.js$|index\.html$)|\.(?:txt|map)$|(?:^|\/)\./
const TAG = /(<script[^>]*\bid="files"[^>]*>)[^<]*(<\/script>)/

/** `play` is the folder. Gives back the name of this version, or nothing if the app isn't in there. */
export function stamp(play) {
  const page = join(play, 'index.html'), keeper = join(play, 'sw.js'); if (!existsSync(page) || !existsSync(keeper)) return ''
  const names = readdirSync(play, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => relative(play, join(f.parentPath, f.name)).split(sep).join('/')).filter((f) => !NOT.test(f)).sort()
  const list = new Map(), one = (name, b) => [name, print(b), b.length, gzipSync(b, { level: 6 }).length, EYES.test(name) ? 1 : 0]
  // The start of a name in a page or a style sheet, without what was put on the end of it last time.
  const named = (from, to) => { const p = posix.normalize(posix.join('play', posix.dirname(from), to)).replace(/^play\//, ''), f = list.get(p); return f ? `${to}?v=${f[1].slice(0, 10)}` : null }
  const bare = (s) => s.replace(/\?v=[0-9a-f]{10}/g, '')
  // The styles ask for the letters by name, so they come after everything else.
  for (const f of names.filter((f) => !f.endsWith('.css'))) list.set(f, one(f, readFileSync(join(play, f))))
  for (const f of names.filter((f) => f.endsWith('.css'))) {
    const at = join(play, f), css = readFileSync(at, 'utf8'), now = bare(css).replace(/url\((["']?)(\.{1,2}\/[^"')]+)\1\)/g, (all, q, to) => { const n = named(f, to); return n ? `url(${q}${n}${q})` : all })
    if (now !== css) writeFileSync(at, now); list.set(f, one(f, Buffer.from(now)))
  }
  const files = names.map((f) => list.get(f)), was = readFileSync(page, 'utf8'); if (!TAG.test(was)) throw new Error('play/index.html has nowhere to put the list of files: <script type="application/json" id="files"></script>')
  let html = bare(was).replace(TAG, '$1$2').replace(/\b(src|href)="(\.{1,2}\/[^"?#]+)"/g, (all, what, to) => { const n = named('index.html', to); return n ? `${what}="${n}"` : all })
  const made = print(JSON.stringify(files) + html).slice(0, 10); html = html.replace(TAG, (_, a, b) => a + JSON.stringify({ made, files }) + b); if (html !== was) writeFileSync(page, html)
  const code = readFileSync(keeper, 'utf8'), next = code.replace(/^self\.twig=.*$/m, () => `self.twig=${JSON.stringify({ made, files: [one('index.html', Buffer.from(html)), ...files] })};`); if (next === code && !code.includes(made)) throw new Error('play/sw.js has no first line to put the list of files in')
  if (next !== code) writeFileSync(keeper, next); return made
}
