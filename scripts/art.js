import sharp from 'sharp'
import { writeFileSync } from 'node:fs'
import prompts from '../reports/art-prompts.json' with { type: 'json' }
import { photos } from '../src/data/visuals.js'
import { content, locales } from '../src/data/content.js'
const original = (id) => sharp(process.argv[2] + '/' + prompts[id].file)
const ledger = []
async function output(image, path, source, purpose, altKey, quality = 84) {
  const { width, height, size } = await image
    .webp({ quality })
    .toFile('public/assets/' + path + '.webp')
  ledger.push({
    path: 'public/assets/' + path + '.webp',
    source: prompts[source].file,
    purpose,
    width,
    height,
    size,
    alt: altKey
      ? Object.fromEntries(locales.map((l) => [l, content(l)[altKey + 'Alt']]))
      : 'decorative',
  })
}
const crop = (left, top, width, height) => ({ left, top, width, height })
for (const [id, [width, , ...rest]] of Object.entries(photos)) {
  const extra = ['hummus', 'lentil', 'guvec', 'coffee'].indexOf(id)
  const i = extra >= 0 ? extra : ['pide', 'breakfast', 'manti', 'kunefe'].indexOf(id)
  const source = extra >= 0 ? 'menu' : i >= 0 ? 'plates' : id === 'grill' ? 'feast' : id
  const raw = original(source)
  if (i >= 0) raw.extract(crop(3 + (i % 2) * 627, 3 + Math.floor(i / 2) * 627, 620, 620))
  if (id === 'feast') raw.extend({ left: 320, right: 0, top: 0, bottom: 0, extendWith: 'mirror' })
  if (id === 'grill') raw.extract(crop(717, 126, 940, 800))
  const buffer = await raw.png().toBuffer()
  for (const w of [width, ...rest])
    await output(
      sharp(buffer).resize(w).modulate({ saturation: 0.93, brightness: 1.02 }),
      'food/' + id + '-' + w,
      source,
      id,
      id,
    )
}
for (const w of [820, 1200]) {
  const path = 'public/assets/food/mobile-' + w + '.avif'
  const { width, height, size } = await original('feast')
    .extract(crop(392, 0, 1280, 941))
    .resize(w)
    .modulate({ saturation: 0.93, brightness: 1.02 })
    .avif({ quality: 46, effort: 6 })
    .toFile(path)
  ledger.push({
    path,
    source: prompts.feast.file,
    purpose: 'mobile hero',
    width,
    height,
    size,
    alt: ledger.find((entry) => entry.purpose === 'feast').alt,
  })
}
for (const w of [640, 1100])
  await output(
    original('feast')
      .extract(crop(392, 0, 1280, 941))
      .resize(w)
      .modulate({ saturation: 0.93, brightness: 1.02 }),
    'food/mobile-' + w,
    'feast',
    'mobile hero',
    'feast',
    79,
  )
for (const [i, name] of ['breakfast', 'grill', 'plate', 'glass'].entries()) {
  const left = (i % 2) * 627,
    top = i > 1 ? 619 : 0
  await output(
    original('settings')
      .extract(crop(left, top, 627, i > 1 ? 635 : 619))
      .resize(i < 2 ? 476 : 226),
    'table/' + name,
    'settings',
    'planner ' + name,
    'settings',
    76,
  )
}
await output(
  original('feast')
    .extract(crop(0, 320, 416, 594))
    .rotate(90)
    .modulate({ brightness: 1.7, saturation: 0.68 }),
  'table/walnut',
  'feast',
  'tabletop texture',
)
const mask = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="450"><path fill="white" d="M81 79 C79 -12 273 -15 282 68 Q284 96 263 132 C222 208 293 249 273 321 C254 412 103 400 94 322 C85 262 132 184 96 126 Q82 97 81 79Z"/></svg>',
)
await output(
  original('feast')
    .extract(crop(430, 410, 360, 450))
    .composite([{ input: mask, blend: 'dest-in' }]),
  'food/tulip',
  'feast',
  'foreground tea glass',
)
writeFileSync(
  'reports/asset-ledger.json',
  JSON.stringify(
    {
      origin: 'OpenAI built-in imagegen, prompts in art-prompts.json',
      classification: 'Generated food and table illustrations. No actual venue or portion photography.',
      permission: 'Private concept, publication and owner review pending',
      images: ledger,
      brand:
        'public/assets/brand/weave.svg original ornamental motif. Typographic name. Not an official logo.',
      other: [
        'public/weave.svg and public/grain.svg retained project ornaments',
        'Cormorant Garamond and Noto Sans via Fontsource, OFL in public/fonts',
        'Lucide, public/icons-LICENSE.txt',
      ],
    },
    null,
    2,
  ),
)
