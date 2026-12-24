// Builds the seasonal logos in public/logos: for each season's yes and no,
// an emoji in the site's dot ring (the season's no colour, or the everyday
// yes green: every season's yes stays green), transparent like dots.png.
// The tab icon, the share image and Slack use them (see makeIDeployFavIcon
// in helpers/constants.ts).
//
//   node scripts/build-logos.mjs
//
// Emoji art: Twemoji (https://github.com/jdecked/twemoji) © Twitter, Inc and
// other contributors, CC-BY 4.0; the sources are in scripts/logo-emoji.
// cheetah.png is the Cheetah Web Services logo (from lantern-nights), gold
// line art, embossed over the site's own dot logo.
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const require = createRequire(import.meta.url)
const React = require('react')
const { ImageResponse } = require('next/dist/compiled/@vercel/og/index.node.js')
// Comes with next; shrinks each PNG to a palette (the cheetah's emboss made
// a 26 KB tab icon).
const sharp = require('sharp')

// Stage -> art (a Twemoji code, or a PNG file) and dot colour (a no stage's
// light colour, keep in step with STAGE_COLORS in helpers/constants.ts; the
// yes logos use the green of public/dots.png). Like public/dots.png the
// logos are transparent; each also gets a gold-dot copy for the share image
// (FESTIVE_GOLD in helpers/constants.ts, like its pill), whose stage colour
// would hide its own dots (built as `<stage>-share`).
const LOGOS = {
  'christmas-no': ['1f385', '#8f1d2c'], // Santa
  // Cheetah Web Services over the everyday yes logo's dots (public/dots.png).
  'christmas-yes': ['cheetah.png', '#0c7205'],
  // Clinking glasses: still toasting. The stage's midnight navy vanishes on a
  // dark tab bar (1:1), so the dots take a brighter blue: 4.6:1 on white,
  // 3.5:1 on dark.
  'newyear-no': ['1f942', '#4a6fd6'],
  'newyear-yes': ['1f389', '#0c7205'], // party popper: fresh start
  'easter-no': ['1f430', '#5b2a86'], // the Easter bunny
  'easter-yes': ['1f423', '#0c7205'], // a hatching chick
  'birthday-no': ['1f382', '#8c1a8a'], // birthday cake
  'birthday-yes': ['1f388', '#0c7205'] // balloon
}

// The site's dotted circle, as the share image draws it.
const og = fs.readFileSync(path.join(root, 'pages', 'api', 'og.tsx'), 'utf8')
const DOTS = og.match(/d="(M329\.84[^"]+)"/)[1]

const source = (file) => path.join(root, 'scripts', 'logo-emoji', file)

const art = (name) => {
  if (name.endsWith('.png')) {
    const png = fs.readFileSync(source(name)).toString('base64')
    // With a dark edge (see EMBOSS), so the thin gold lines hold up.
    return `<image x="28" y="28" width="124" height="124" preserveAspectRatio="xMidYMid meet" filter="url(#emboss)" href="data:image/png;base64,${png}"/>`
  }
  const inner = fs
    .readFileSync(source(`${name}.svg`), 'utf8')
    .replace(/^<svg[^>]*>|<\/svg>\s*$/g, '')
  return `<svg x="31" y="31" width="118" height="118" viewBox="0 0 36 36">${inner}</svg>`
}

// A dark edge below right, so the cheetah's thin gold lines keep their
// shape on a white tab bar. (No light edge: with the dots cleared around
// it, that only drew a white halo.)
const EMBOSS = `<filter id="emboss" x="-10%" y="-10%" width="120%" height="120%">
<feOffset in="SourceAlpha" dx="2" dy="2" result="down"/>
<feFlood flood-color="#3a2a00" flood-opacity=".75"/>
<feComposite in2="down" operator="in" result="shadow"/>
<feMerge><feMergeNode in="shadow"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>`

// The dots fill the whole logo except under the art itself: the mask cuts
// out the art's own outline, grown by a few pixels (black, so the mask hides
// the dots there), and the dots around it stay.
const CUT = `<filter id="cut" filterUnits="userSpaceOnUse" x="0" y="0" width="180" height="180">
<feMorphology in="SourceAlpha" operator="dilate" radius="5"/>
</filter>`

const badge = (name, dots) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
<defs>${EMBOSS}${CUT}</defs>
<mask id="art" maskUnits="userSpaceOnUse" x="0" y="0" width="180" height="180"><rect width="180" height="180" fill="#fff"/><g filter="url(#cut)">${art(name)}</g></mask>
<g mask="url(#art)"><svg x="2" y="2" width="176" height="176" viewBox="98 28 504 504"><path fill="${dots}" d="${DOTS}"/></svg></g>
${art(name)}
</svg>
`

// Each PNG's name carries a hash of its content, so a changed logo gets a
// new URL: browsers keep tab icons cached long after a reload. The map from
// stage to file goes to helpers/logos.json for the app.
const dir = path.join(root, 'public', 'logos')
for (const f of fs.readdirSync(dir)) fs.rmSync(path.join(dir, f))
const files = {}
const builds = Object.entries(LOGOS).flatMap(([name, [file, dots]]) => [
  [name, file, dots],
  [`${name}-share`, file, '#f4c95d']
])
for (const [name, file, dots] of builds) {
  const svg = badge(file, dots)
  const png = new ImageResponse(
    React.createElement('img', {
      src: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`,
      width: 180,
      height: 180
    }),
    { width: 180, height: 180 }
  )
  const bytes = await sharp(Buffer.from(await png.arrayBuffer()))
    .png({ palette: true, compressionLevel: 9, effort: 10 })
    .toBuffer()
  const hash = crypto
    .createHash('sha256')
    .update(bytes)
    .digest('hex')
    .slice(0, 8)
  fs.writeFileSync(path.join(dir, `${name}.${hash}.png`), bytes)
  files[name] = `/logos/${name}.${hash}.png`
}
fs.writeFileSync(
  path.join(root, 'helpers', 'logos.json'),
  JSON.stringify(files, null, 2) + '\n'
)
console.log(`wrote ${builds.length} logos to public/logos`)
