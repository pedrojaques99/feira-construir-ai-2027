// Teste das fotos (fundo e frame) no desktop: carregar, soltar, foco, zoom, tratamento, arrastar, exportar.
// Uso: node teste-foto.mjs <pasta-dos-prints>   (servidor em 127.0.0.1:8727: python servidor.py)
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { homedir } from 'node:os'
import { pathToFileURL } from 'node:url'
const cache = join(process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local'), 'npm-cache', '_npx')
const dir = readdirSync(cache).find(d => existsSync(join(cache, d, 'node_modules', 'playwright', 'index.js')))
const pw = await import(pathToFileURL(join(cache, dir, 'node_modules', 'playwright', 'index.js')).href)
const { chromium } = pw.default ?? pw
const OUT = process.argv[2] || '.'
const FOTO_A = 'design-shots/antes-depois.jpg', FOTO_B = 'design-shots/home-1280.png'

const b = await chromium.launch()
const pg = await b.newPage({ viewport: { width: 1440, height: 900 } })
const erros = []; pg.on('pageerror', e => erros.push(e.message)); pg.on('console', m => m.type() === 'error' && erros.push(m.text()))
await pg.goto('http://127.0.0.1:8727/', { waitUntil: 'networkidle' })
let ok = 0, total = 0
const confere = (nome, cond) => { total++; if (cond) ok++; console.log(`${cond ? '✓' : '✗'} ${nome}`) }
const svg = () => pg.$eval('#stage', s => s.innerHTML)

await pg.click('.vt button[title="Fotos"]')
confere('aba Fotos abre com zona de soltar e as 12 fotos da feira', await pg.isVisible('.fz:has-text("Solte a foto aqui")') && (await pg.$$('.grp:not([hidden]) .feira button')).length === 12)

// 1. foto de fundo pelo seletor
const [fc] = await Promise.all([pg.waitForEvent('filechooser'), pg.click('.grp:not([hidden]) .fz')])
await fc.setFiles(FOTO_A); await pg.waitForFunction(() => document.querySelector('#stage #foto-fundo image'))
confere('foto de fundo entra atrás do pattern', /<g id="foto-fundo">[\s\S]*<g id="fundo-gerado">/.test(await svg()))
confere('foto de fundo usa blob no palco', (await svg()).includes('href="blob:'))

// 2. tratamento e zoom
await pg.click('.grp:not([hidden]) .seg button[aria-label="Verde"]'); await pg.waitForTimeout(150)
confere('duotone verde aplicado', /filter="url\(#m\d+_verde\)"/.test(await svg()))
await pg.evaluate(() => { P.fundoZoom = 2; sync(); draw() }); await pg.waitForTimeout(150)
const w2 = await pg.$eval('#foto-fundo image', i => +i.getAttribute('width'))
await pg.evaluate(() => { P.fundoZoom = 1; sync(); draw() }); await pg.waitForTimeout(150)
const w1 = await pg.$eval('#foto-fundo image', i => +i.getAttribute('width'))
confere('zoom 2× dobra a foto', Math.abs(w2 / w1 - 2) < .01)

// 3. foco pela miniatura
const z = await pg.$('.grp:not([hidden]) .fz.tem'), r = await z.boundingBox()
await pg.mouse.click(r.x + 4, r.y + r.height / 2)
confere('clique na miniatura move o foco para a esquerda', await pg.evaluate(() => P.fundoFx < .2))

// 4. frame: ligar, soltar foto (DataTransfer) e conferir reserva
await pg.click('.grp:not([hidden]) .onde button[title="Frame"]'); await pg.click('.grp:not([hidden]) .seg button:has-text("On")')
confere('frame liga já com a foto da feira', !!(await pg.waitForSelector('#stage [data-el="frame"] image', { timeout: 5000 }).catch(() => null)) && await pg.evaluate(() => FOTOS.frame?.feira === 5))
const bytes = [...readFileSync(FOTO_B)]
await pg.evaluate(async bs => {
  const dt = new DataTransfer(); dt.items.add(new File([new Uint8Array(bs)], 'f.png', { type: 'image/png' }))
  const z = [...document.querySelectorAll('.fz')].at(-1); z.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true }))
}, bytes)
await pg.waitForFunction(() => document.querySelector('#stage [data-el="frame"] image'))
confere('soltar arquivo põe a foto no frame', true)

// 4b. colunas: ligar já traz fotos da feira; clicar numa miniatura soma
await pg.click('.grp:not([hidden]) .onde button[title="Colunas"]'); await pg.click('.grp:not([hidden]) .seg button:has-text("On")')
await pg.waitForFunction(() => GALERIA.length >= 4, null, { timeout: 8000 }).catch(() => {})
confere('colunas ligam com 4 fotos da feira', await pg.evaluate(() => GALERIA.length === 4 && GALERIA.every(f => f.feira != null)))
await pg.click('.grp:not([hidden]) .feira button:nth-child(2)'); await pg.waitForFunction(() => GALERIA.length === 5, null, { timeout: 5000 }).catch(() => {})
confere('clique na foto da feira soma às colunas', await pg.evaluate(() => GALERIA.length === 5))

// 5. arrastar o frame
const fb = await (await pg.$('#stage [data-el="frame"]')).boundingBox()
await pg.mouse.move(fb.x + fb.width / 2, fb.y + fb.height / 2); await pg.mouse.down()
await pg.mouse.move(fb.x + fb.width / 2 - 200, fb.y + fb.height / 2 + 40, { steps: 6 }); await pg.mouse.up()
confere('frame arrasta (P.mov.frame)', await pg.evaluate(() => !!(P.mov || {}).frame))
await pg.screenshot({ path: join(OUT, 'foto-desktop.png') })

// 6. exportação embute dataURL
const exp = await pg.evaluate(() => render(P, { export: true, ...IMG(true) }))
confere('SVG exportado embute as fotos', (exp.match(/href="data:image/g) || []).length >= 2 && !exp.includes('blob:'))

confere('console sem erros', !erros.length); if (erros.length) console.log(erros)
console.log(`\n${ok} de ${total}`)
await b.close(); process.exit(ok === total ? 0 : 1)
