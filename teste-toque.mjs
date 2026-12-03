// Teste de toque da máquina em celular emulado (iPhone 13): folha, abas, slider, duplo toque, pinça.
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { homedir } from 'node:os'
import { pathToFileURL } from 'node:url'
const cache = join(process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local'), 'npm-cache', '_npx')
const dir = readdirSync(cache).find(d => existsSync(join(cache, d, 'node_modules', 'playwright', 'index.js')))
const pw = await import(pathToFileURL(join(cache, dir, 'node_modules', 'playwright', 'index.js')).href)
const { chromium, devices } = pw.default ?? pw
const OUT = process.argv[2] || '.'  // uso: node teste-toque.mjs <pasta-dos-prints> (servidor em 127.0.0.1:8727)
const b = await chromium.launch()
const ctx = await b.newContext({ ...devices['iPhone 13'] })
const pg = await ctx.newPage()
const erros = []; pg.on('pageerror', e => erros.push(e.message)); pg.on('console', m => m.type() === 'error' && erros.push(m.text()))
await pg.goto('http://127.0.0.1:8727/index.html'); await pg.waitForTimeout(1500)
const ok = (n, v) => console.log((v ? 'OK   ' : 'FALHA') + ' ' + n)
const cdp = await ctx.newCDPSession(pg)
const toque = async (pts, type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i })) })

// 1. sem rolagem de página
ok('página não rola', await pg.evaluate(() => document.scrollingElement.scrollHeight <= innerHeight + 1))
// 2. slider: um toque não abre teclado
const sl = await pg.locator('.row.sl').first().boundingBox()
await pg.touchscreen.tap(sl.x + sl.width / 2, sl.y + sl.height / 2); await pg.waitForTimeout(400)
ok('toque simples no slider não abre input', await pg.locator('.row.sl input').count() === 0)
// 3. slider: arrastar com o dedo muda o valor
const v0 = await pg.evaluate(() => P.celulas)
await toque([[sl.x + 40, sl.y + 15]], 'touchStart')
for (let i = 1; i <= 8; i++) { await toque([[sl.x + 40 + i * 15, sl.y + 15]], 'touchMove'); await pg.waitForTimeout(16) }
await toque([], 'touchEnd'); await pg.waitForTimeout(1200)
ok(`arrastar slider muda valor (${v0} → ${await pg.evaluate(() => P.celulas)})`, await pg.evaluate(v => P.celulas !== v, v0))
// 4. aba Texto
console.log(await pg.getByRole('tab', { name: 'Texto' }).count()); await pg.getByRole('tab', { name: 'Texto' }).first().tap(); await pg.waitForTimeout(300); console.log(await pg.evaluate(()=>[UI.tab,document.body.dataset.aba,document.body.dataset.folha]))
ok('aba Texto abre', await pg.evaluate(() => UI.tab === 'texto'))
await pg.screenshot({ path: OUT + '/t-texto.png' })
// 5. duplo toque em área vazia cria texto
const st = await pg.locator('#stage > svg').boundingBox()
const nx = await pg.evaluate(() => (P.extras || []).length)
const [px, py] = [st.x + st.width * .5, st.y + st.height * .88]
await pg.touchscreen.tap(px, py); await pg.waitForTimeout(120); await pg.touchscreen.tap(px, py); await pg.waitForTimeout(400)
ok('duplo toque cria texto livre', await pg.evaluate(n => (P.extras || []).length === n + 1, nx))
await pg.keyboard.type('Oi'); await pg.evaluate(() => document.activeElement.blur()); await pg.waitForTimeout(300)
// 6. selecionar título e pinçar
const tit = await pg.locator('[data-el="titulo"]').boundingBox()
await pg.touchscreen.tap(tit.x + 20, tit.y + tit.height / 2); await pg.waitForTimeout(300)
ok('toque seleciona título', await pg.evaluate(() => SEL === 'titulo'))
await pg.screenshot({ path: OUT + '/t-sel.png' })
const t0 = await pg.evaluate(() => P.tamTitulo), cx = st.x + st.width / 2, cy = st.y + st.height * .55
await toque([[cx - 30, cy], [cx + 30, cy]], 'touchStart')
for (let i = 1; i <= 6; i++) await pg.waitForTimeout(16), await toque([[cx - 30 - i * 8, cy], [cx + 30 + i * 8, cy]], 'touchMove')
await toque([], 'touchEnd'); await pg.waitForTimeout(1200)
const t1 = await pg.evaluate(() => P.tamTitulo)
ok(`pinça aumenta título (${t0} → ${t1})`, t1 > t0 * 1.3)
// 7. folha: alça alterna para cheia, toque no palco volta
await pg.locator('.alca').tap(); await pg.waitForTimeout(350)
ok('alça abre folha cheia', await pg.evaluate(() => document.body.dataset.folha === 'full'))
await pg.screenshot({ path: OUT + '/t-cheia.png' })
{ const sb = await pg.evaluate(()=>{const r=stage.getBoundingClientRect();return [r.right-6,r.top+8]}); await pg.touchscreen.tap(sb[0], sb[1]) }; await pg.waitForTimeout(350)
ok('toque no palco volta para meia', await pg.evaluate(() => document.body.dataset.folha === 'half'))
// 8. formatos e exportar
await pg.getByRole('tab', { name: 'Formatos' }).tap(); await pg.waitForTimeout(300)
await pg.screenshot({ path: OUT + '/t-formatos.png' })
await pg.getByRole('radio', { name: /Story/ }).tap(); await pg.waitForTimeout(400)
ok('troca para story', await pg.evaluate(() => P.formato === 'story'))
await pg.screenshot({ path: OUT + '/t-story.png' })
await pg.locator('#topo .cta').tap(); await pg.waitForTimeout(400)
await pg.screenshot({ path: OUT + '/t-export.png' })
await pg.mouse.click(5, 300); await pg.waitForTimeout(200)
await pg.locator('#bar [aria-label="Variações"]').tap(); await pg.waitForTimeout(800)
await pg.screenshot({ path: OUT + '/t-var.png' })
await pg.locator('.fecha').tap(); await pg.waitForTimeout(200)
ok('fecha variações', await pg.evaluate(() => !document.querySelector('#grid').classList.contains('on')))
// 9. deitado
await pg.setViewportSize({ width: 844, height: 390 }); await pg.waitForTimeout(600)
await pg.screenshot({ path: OUT + '/t-deitado.png' })
ok('sem erros no console', !erros.length); if (erros.length) console.log(erros)
await b.close()
