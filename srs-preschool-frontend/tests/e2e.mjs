/**
 * End-to-end checks in a real browser, against the real API and database.
 * Build the website first (npm run build), then: npm run test:e2e
 * Every flow gets its own temporary database, API and website (see stack.mjs), so flows cannot disturb each other or the real data.
 * Options: CHROME_PATH, JOBS (flows at once, default 4), SITE_BUILD (folder of the built site), TEST_DB_SERVER;
 * pass "layout", "flows", "api" or names of flows (such as "teacher parent") to run a part.
 */
import puppeteer from 'puppeteer-core'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { startStack, buildApi, sql } from './stack.mjs'

const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const WIDTHS = [320, 360, 390, 425, 768, 1024, 1280, 1440, 1920]
const parts = process.argv.slice(2)
const wants = (...names) => !parts.length || names.some(name => parts.includes(name))
const PUBLIC = ['/', '/about', '/programs', '/programs/upper-class', '/admissions', '/admissions/apply', '/admissions/status', '/gallery', '/activities', '/events', '/events/annual-sports-day', '/staff', '/testimonials', '/contact', '/privacy', '/terms', '/login', '/no-such-page']
const PORTAL = ['', '/children', '/attendance', '/investment', '/applications', '/updates', '/announcements', '/events', '/gallery', '/notifications', '/messages', '/account'].map(p => `/portal${p}`).concat(['/workbench', '/workbench/words/1', '/workbench/play/1', '/workbench/play/4', '/workbench/play/6', '/workbench/play/7', '/workbench/play/8'])
const ADMIN = ['', '/attendance', '/investments', '/calendar', '/tasks', '/words', '/play', '/admissions', '/students', '/parents', '/messages', '/notifications', '/sections', '/programs', '/classes', '/activities', '/staff', '/updates', '/gallery', '/gallery-categories', '/events', '/announcements', '/testimonials', '/content', '/accounts', '/settings', '/account'].map(p => `/admin${p}`)

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true })
const failures = []
let passed = 0
const check = (ok, name) => { if (ok) passed++; else { failures.push(name); console.log('FAIL', name) } }

async function newPage(context, tag, stack) {
  const page = await context.newPage()
  page.stack = stack
  page.setDefaultTimeout(12000)
  // Poll on a timer: animation frames are paused in tabs that are not in front.
  const wait = page.waitForFunction.bind(page)
  page.waitForFunction = (fn, options, ...args) => wait(fn, { polling: 100, ...options }, ...args)
  page.on('pageerror', error => check(false, `${tag()} page error: ${error.message}`))
  page.on('console', (message) => {
    if (!['error', 'warn'].includes(message.type())) return
    if (/404 \(|google|maps/i.test(message.text() + message.location()?.url)) return
    // Answers such as "wrong password" are part of the checks. The browser reports them as failed loads.
    if (/status of 4(00|01|03|09|29)/.test(message.text()) && message.location()?.url?.includes('/api/')) return
    check(false, `${tag()} console: ${message.text().slice(0, 200)}`)
  })
  await page.setRequestInterception(true)
  page.on('request', request => request.url().startsWith(stack.base) || /^(data|blob):/.test(request.url()) ? request.continue() : request.abort('blockedbyclient').catch(() => {}))
  return page
}
const ready = page => page.waitForFunction(() => document.querySelector('#__nuxt')?.__vue_app__ && document.querySelector('h1') && window.useNuxtApp?.().isHydrating === false)
const open = async (page, url) => { await page.goto(page.stack.base + url, { waitUntil: 'load' }); await ready(page); await new Promise(r => setTimeout(r, 250)) }
const text = page => page.evaluate(() => document.body.innerText)
const waitText = (page, value) => page.waitForFunction(v => document.body.innerText.includes(v), {}, value)
const fill = async (page, name, value) => {
  await page.waitForSelector(`[name="${name}"]`)
  await page.$eval(`[name="${name}"]`, (el, v) => {
    if (el.type === 'checkbox' || el.type === 'radio') { if (el.checked !== v) el.click(); return }
    const proto = el.tagName === 'SELECT' ? HTMLSelectElement : el.tagName === 'TEXTAREA' ? HTMLTextAreaElement : HTMLInputElement
    Object.getOwnPropertyDescriptor(proto.prototype, 'value').set.call(el, v)
    el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }))
  }, value)
}
const click = async (page, selector) => { await page.waitForSelector(selector, { visible: true }); await page.$eval(selector, el => el.click()) }
const signIn = async (page, who) => { await open(page, '/login'); await click(page, `[data-test="demo-${who}"]`); await page.waitForFunction(() => /^\/(admin|portal)/.test(location.pathname)); await page.waitForSelector('main h1') }

async function layout(stack, urls, who, workers) {
  const context = await browser.createBrowserContext()
  if (who) { const page = await newPage(context, () => 'login', stack); await signIn(page, who); await page.close() }
  const queue = [...urls]
  const links = new Set()
  await Promise.all(Array.from({ length: workers }, async () => {
    let url = ''
    const page = await newPage(context, () => url, stack)
    while (queue.length) {
      url = queue.shift()
      try {
        await open(page, url)
        for (const width of WIDTHS) {
          await page.setViewport({ width, height: 850 })
          await new Promise(r => setTimeout(r, 60))
          const result = await page.evaluate(() => {
            const root = document.documentElement
            const wide = root.scrollWidth > root.clientWidth + 1
            // Clipped containers can hide overflow, so also look for text that runs past the screen edge.
            const cut = [...document.querySelectorAll('main h1, main h2, main h3, main p, main a, main button, main input, main select, main dd, header a, header button')].filter((el) => {
              const box = el.getBoundingClientRect()
              return box.width && getComputedStyle(el).visibility !== 'hidden' && !el.closest('.sr-only, .overflow-x-auto') && !el.classList.contains('sr-only') && (box.right > root.clientWidth + 1 || box.left < -1)
            }).map(el => el.innerText?.slice(0, 40) || el.tagName)
            return { wide, cut }
          })
          check(!result.wide && !result.cut.length, `${url} at ${width}px overflows ${result.cut.slice(0, 3).join(' | ')}`)
        }
        const quality = await page.evaluate(() => ({
          h1: document.querySelectorAll('h1').length, title: document.title,
          alt: [...document.images].filter(i => !i.hasAttribute('alt')).length,
          names: [...document.querySelectorAll('button, a[href]')].filter(el => !(el.innerText?.trim() || el.textContent.trim() || el.getAttribute('aria-label') || el.querySelector('[aria-label], img[alt]:not([alt=""])'))).length,
          labels: [...document.querySelectorAll('input, select, textarea')].filter(el => !el.labels?.length && !el.getAttribute('aria-label')).length,
          links: [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href'))
        }))
        check(quality.h1 === 1, `${url} has ${quality.h1} h1`)
        check(quality.title.includes('SRS Preschool'), `${url} title "${quality.title}"`)
        check(!quality.alt && !quality.names && !quality.labels, `${url} accessibility: ${JSON.stringify({ alt: quality.alt, names: quality.names, labels: quality.labels })}`)
        quality.links.filter(l => l.startsWith('/')).forEach(l => links.add(l.split(/[?#]/)[0]))
        check(!quality.links.some(l => l === '#' || l === ''), `${url} has an empty link`)
        const broken = await page.evaluate(async () => {
          document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager' })
          await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 4000) })))
          return [...document.images].filter(i => !i.naturalWidth).map(i => i.src.slice(0, 90))
        })
        check(!broken.length, `${url} broken images ${broken}`)
      } catch (error) { check(false, `${url} ${error.message}`) }
    }
  }))
  for (const link of links) { const response = await fetch(stack.base + link); check(response.ok, `link ${link} -> ${response.status}`) }
  await context.close()
}

async function flow(name, run) {
  const stack = await startStack(name)
  const context = await browser.createBrowserContext()
  const page = await newPage(context, () => name, stack)
  await page.setViewport({ width: 1280, height: 900 })
  try { await run(page) } catch (error) { check(false, `${name}: ${error.message.slice(0, 200)} at ${page.url()}`) }
  await context.close()
  check(!stack.problems().length, `${name}: server problems ${stack.problems().join(' | ')}`)
  await stack.stop()
}

const flows = {
  async website(page) {
    for (const url of ['/workbench', '/workbench/words/1', '/portal', '/admin']) { await open(page, url); check(new URL(page.url()).pathname === '/login', `${url} needs a login`) }
    await open(page, '/register'); check(new URL(page.url()).pathname === '/login', 'no public registration')
    for (const url of ['/contact', '/testimonials']) { await open(page, url); check(await page.$('[data-test=sign-in-card]') && !await page.$('main form'), `${url} is read-only for visitors`) }
    await open(page, '/'); check(!await page.$('main a[href^="/workbench"]'), 'home does not link into the workbench'); await page.waitForSelector('[data-test=calendar] [data-day]'); check(true, 'home calendar')
    await page.waitForFunction(() => !document.querySelector('#splash')); await click(page, '[data-test=workbench-button]'); await page.waitForSelector('[data-test=members-only]'); check((await page.$eval('[data-test=members-only]', e => e.innerText)).includes('member of our preschool') && new URL(page.url()).pathname === '/', 'visitor is invited to join')
    for (const [width, height] of [[320, 568], [360, 740], [667, 375], [768, 1024], [1440, 900]]) { await page.setViewport({ width, height }); await new Promise(r => setTimeout(r, 900)); check(await page.$eval('[data-test=members-only]', e => { const b = e.getBoundingClientRect(); return e.scrollWidth <= e.clientWidth && b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight + 1 && [...e.querySelectorAll('a')].every(a => a.getBoundingClientRect().bottom <= innerHeight) }), `members pop-up fits ${width}x${height}`) }
    await page.keyboard.press('Escape'); await page.waitForFunction(() => !document.querySelector('[data-test=members-only]')); check(true, 'pop-up closes with Escape')
    await click(page, '[data-test=workbench-button]'); await page.waitForSelector('[data-test=members-only]'); await page.evaluate(() => [...document.querySelectorAll('[data-test=members-only] a')].find(a => a.innerText.includes('I have a login')).click()); await page.waitForFunction(() => location.pathname === '/login' && location.search.includes('workbench')); check(true, 'pop-up leads to sign in')
    await signIn(page, 'parent'); await open(page, '/'); await click(page, '[data-test=workbench-button]'); await page.waitForFunction(() => location.pathname === '/workbench'); check(true, 'members open the workbench from the home page')
    await open(page, '/contact')
    await click(page, '[data-test="contact-form"] button[type=submit]')
    check(await page.$$eval('[aria-invalid=true]', e => e.length) === 4, 'contact form flags the 4 required fields')
    for (const [k, v] of Object.entries({ name: 'Test Person', email: 'test@mail.example', phone: '0770000000', subject: 'Fees', message: 'Hello from the test suite' })) await fill(page, k, v)
    await click(page, '[data-test="contact-form"] button[type=submit]'); await waitText(page, 'Message sent'); check(true, 'contact sent')
    await open(page, '/gallery')
    const count = await page.$$eval('[data-test=gallery] li', e => e.length)
    await page.evaluate(() => [...document.querySelectorAll('button')].find(b => b.innerText === 'Concerts').click())
    await page.waitForFunction(n => document.querySelectorAll('[data-test=gallery] li').length < n, {}, count); check(true, 'gallery filter')
    await click(page, '[data-test=gallery] button'); await page.waitForSelector('[role=dialog] img')
    const before = await page.$eval('[role=dialog] p', e => e.innerText); await page.keyboard.press('ArrowRight')
    await page.waitForFunction(b => document.querySelector('[role=dialog] p').innerText !== b, {}, before)
    await page.keyboard.press('Escape'); await page.waitForFunction(() => !document.querySelector('[role=dialog]')); check(true, 'lightbox keys')
    await page.evaluate(() => [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'Videos').click())
    await page.waitForFunction(() => document.querySelectorAll('[data-test=gallery] li').length === 3)
    await click(page, '[data-test=gallery] button'); await page.waitForFunction(() => document.querySelector('video')?.readyState >= 2); check(true, 'video plays')
    await open(page, '/programs'); check(await page.$$eval('[data-test=programs] li', e => e.length) === 2, 'two classes')
    await open(page, '/activities'); await click(page, '[data-test=activities] a'); await page.waitForSelector('[role=dialog]'); check(page.url().includes('open='), 'activity dialog')
    await open(page, '/'); await page.evaluate(() => document.querySelector('.reveal').scrollIntoView({ behavior: 'instant', block: 'center' })); await page.waitForFunction(() => { const el = document.querySelector('.reveal-in'); return !!el && getComputedStyle(el).opacity === '1' }); check(true, 'sections appear on scroll')
    await page.$eval('#day-tab-3', e => e.click()); await page.waitForFunction(() => document.querySelector('#day-tab-3').getAttribute('aria-selected') === 'true'); check(true, 'day timeline')
    await page.setViewport({ width: 375, height: 800 }); await open(page, '/'); await click(page, 'button[aria-label="Open menu"]'); await page.waitForSelector('[role=dialog] nav')
    await page.evaluate(() => [...document.querySelectorAll('[role=dialog] a')].find(a => a.innerText.includes('Our Classes')).click())
    await page.waitForFunction(() => location.pathname === '/programs' && !document.querySelector('[role=dialog]')); check(true, 'mobile menu')
  },
  async admission(page) {
    await open(page, '/admissions/apply?program=2'); check(new URL(page.url()).pathname === '/admissions/apply', 'anyone can apply without a login')
    await click(page, '[data-test=next]'); check(await page.$('[aria-invalid=true]') !== null, 'apply blocks empty step')
    check(await page.$eval('[name=programId]', e => e.selectedOptions[0].text.includes('Upper Class')), 'apply preselects the program')
    const y = new Date().getFullYear()
    await fill(page, 'childName', 'Test Child'); await fill(page, 'dateOfBirth', `${y - 15}-01-01`); check((await text(page)).includes('We welcome children aged'), 'apply checks age')
    await fill(page, 'dateOfBirth', `${y - 4}-01-01`); await fill(page, 'gender', 'Girl'); await fill(page, 'startDate', `${y + 1}-02-01`); await click(page, '[data-test=next]')
    await page.waitForSelector('[name=guardianName]')
    for (const [k, v] of Object.entries({ guardianName: 'Test Parent', relationship: 'Mother', email: 'apply@mail.example', phone: '0771234567', address: '1 Test Lane', emergencyName: 'Aunt Test', emergencyPhone: '0777654321', emergencyRelationship: 'Aunt' })) await fill(page, k, v)
    await click(page, '[data-test=next]'); await fill(page, 'allergies', 'SECRET-ALLERGY'); await click(page, '[data-test=next]')
    const dir = await mkdtemp(path.join(tmpdir(), 'srs-')); const good = path.join(dir, 'birth.pdf'); const bad = path.join(dir, 'bad.exe'); await writeFile(good, '%PDF-1.4'); await writeFile(bad, 'x')
    const input = await page.waitForSelector('[data-test=documents]'); await input.uploadFile(bad); await waitText(page, 'was not added'); await input.uploadFile(good); await waitText(page, 'birth.pdf'); check(true, 'document checks')
    await click(page, '[data-test=next]'); await page.waitForSelector('[name=consentTerms]'); await click(page, '[data-test=next]'); check((await text(page)).includes('Please confirm this.'), 'apply needs consent')
    await fill(page, 'consentAccurate', true); await fill(page, 'consentTerms', true); await click(page, '[data-test=next]')
    const reference = await (await page.waitForSelector('[data-test=reference]')).evaluate(e => e.innerText); check(/^SRS-\d{4}-\d{6}$/.test(reference), `reference ${reference}`)
    await open(page, '/admissions/status'); await fill(page, 'reference', reference); await fill(page, 'email', 'wrong@mail.example'); await click(page, '[data-test=status-form] button[type=submit]'); await waitText(page, 'No match found')
    await fill(page, 'email', 'apply@mail.example'); await click(page, '[data-test=status-form] button[type=submit]'); await page.waitForSelector('[data-test=status-result]')
    const shown = await text(page); check(shown.includes('Pending') && !shown.includes('SECRET-ALLERGY'), 'tracker hides medical data')
    // The teacher reviews it, tells the family, enrols the child and makes the login.
    await signIn(page, 'teacher'); await page.waitForSelector('[data-test=applications]'); check((await page.$eval('[data-test=applications]', e => e.innerText)).includes('Test Child'), 'teacher sees the new application')
    await open(page, '/admin/admissions'); await page.waitForSelector('[data-test=table] tbody tr'); await page.type('[data-test=search]', reference)
    await page.waitForFunction(() => document.querySelectorAll('[data-test=table] tbody tr').length === 1); await click(page, '[data-test=table] tbody button'); await page.waitForSelector('[data-test=admission-detail]')
    await fill(page, 'status', 'Approved'); await fill(page, 'note', 'Please bring the birth certificate.'); await page.waitForFunction(() => !document.querySelector('[data-test=save-status]').disabled); await click(page, '[data-test=save-status]'); await click(page, '[data-test=confirm]'); await waitText(page, 'Enrol in a class')
    check(await page.$eval('[data-test=document]', async (a) => { const r = await fetch(a.href); return r.ok && (await r.text()).startsWith('%PDF') }) && (await fetch(await page.$eval('[data-test=document]', a => a.href))).status === 401, 'only staff can open the documents')
    const told = await page.$eval('[data-test=tell-family]', e => [e.querySelector('[data-test=message]').textContent, ...[...e.querySelectorAll('a')].map(a => a.href)]); check(told[0].includes('Good news') && told[0].includes('birth certificate') && told.some(h => h.startsWith('mailto:apply@mail.example')) && told.some(h => h.startsWith('https://wa.me/94771234567')), 'message for the family is ready'); await click(page, '[data-test=told]'); await waitText(page, 'Told on')
    await page.evaluate(() => { const s = [...document.querySelectorAll('[role=dialog] select')].at(-1); s.selectedIndex = 1; s.dispatchEvent(new Event('change', { bubbles: true })) })
    await page.waitForFunction(() => { const b = [...document.querySelectorAll('button')].find(b => b.innerText === 'Enrol child'); return b && !b.disabled }); await page.evaluate(() => [...document.querySelectorAll('button')].find(b => b.innerText === 'Enrol child').click()); await waitText(page, 'Enrolled as a student'); check(true, 'approve and enrol')
    await click(page, '[data-test=make-login]'); await page.waitForSelector('#resource-form [name=password]'); await fill(page, 'password', 'Kite2026'); await click(page, '[data-test=save]'); await page.waitForSelector('[data-test=handover]')
    await open(page, '/admin'); await page.$eval('[data-test=logout]', e => e.click()); await page.waitForFunction(() => location.pathname === '/'); await open(page, '/admissions/status'); await fill(page, 'reference', reference); await fill(page, 'email', 'apply@mail.example'); await click(page, '[data-test=status-form] button[type=submit]'); await waitText(page, 'Good news'); check((await text(page)).includes('birth certificate'), 'family sees the answer and the message')
    await open(page, '/login'); await fill(page, 'email', 'apply@mail.example'); await fill(page, 'password', 'Kite2026'); await click(page, '[data-test=login-form] button[type=submit]'); await page.waitForSelector('[data-test=my-child]'); check((await text(page)).includes('Test Child'), 'accepted family signs in and sees their child')
    await open(page, '/portal'); await page.$eval('[data-test=logout]', e => e.click()); await page.waitForFunction(() => location.pathname === '/'); await signIn(page, 'admissions')
    await open(page, '/admin/programs'); check(new URL(page.url()).pathname === '/admin', 'role blocks other modules')
  },
  async parent(page) {
    await open(page, '/portal'); check(page.url().includes('/login'), 'portal needs sign-in')
    await fill(page, 'email', 'parent@srs.example'); await fill(page, 'password', 'wrong'); await click(page, '[data-test=login-form] button[type=submit]'); await waitText(page, 'do not match'); check(true, 'wrong password refused')
    await signIn(page, 'parent'); await open(page, '/admin'); check(new URL(page.url()).pathname === '/portal', 'parent kept out of admin');
    await page.waitForSelector('[data-test=clock]'); check(/^\d{1,2}[.:]\d{2} [ap]m/.test(await page.$eval('[data-test=clock]', e => e.innerText)), 'parent home shows the time')
    await open(page, '/portal/notifications'); await click(page, '[data-test=read-all]'); await waitText(page, 'You are up to date'); check(true, 'notifications read')
    await open(page, '/portal/messages'); await fill(page, 'subject', 'Early pick-up'); await fill(page, 'message', 'We will come at noon today.'); await click(page, '[data-test=portal-message] button[type=submit]'); await waitText(page, 'Early pick-up'); check(true, 'portal message')
    await open(page, '/portal/account'); await fill(page, 'name', 'Ruwani Changed'); await click(page, '[data-test=account-form] button[type=submit]'); await page.waitForFunction(() => document.querySelector('header').innerText.includes('Ruwani Changed')); check(true, 'profile saved')
    await click(page, '[data-test=logout]'); await page.waitForFunction(() => location.pathname === '/')
  },
  async family(page, who = 'teacher') {
    // The teacher makes a login and adds two children to it. The parent signs in and sees them, but cannot change them.
    await signIn(page, who); await open(page, '/admin/parents?new=1'); await page.waitForSelector('#resource-form')
    for (const [k, v] of Object.entries({ name: 'Nuwan Test', email: 'nuwan@mail.example', phone: '0770001112' })) await fill(page, k, v)
    await click(page, '[data-test=save]'); check((await text(page)).includes('Type a password'), 'a new login needs a password'); await fill(page, 'password', 'Kite2026'); await click(page, '[data-test=save]')
    await page.waitForSelector('[data-test=handover]'); check((await page.$eval('[data-test=handover]', e => e.innerText)).includes('Kite2026'), 'login details to hand over')
    check(await page.evaluate(() => !Object.values(localStorage).some(v => v.includes('Kite2026'))), 'password is not kept in the browser')
    const out = async () => { await page.goto(page.stack.base + (page.url().includes('/admin') ? '/admin' : '/portal')); await ready(page); await click(page, '[data-test=logout]'); await page.waitForFunction(() => location.pathname === '/') }
    const into = async (password) => { if (new URL(page.url()).pathname !== '/login') await open(page, '/login'); await fill(page, 'email', 'nuwan@mail.example'); await fill(page, 'password', password); await click(page, '[data-test=login-form] button[type=submit]') }
    // Before a child is linked, the parent sees a clear message and nothing to fill in.
    await out(); check(new URL(page.url()).pathname === '/', 'sign out opens the main home page'); await into('Kite2026'); await page.waitForFunction(() => location.pathname === '/portal'); await page.waitForSelector('[data-test=no-child]'); check(!(await text(page)).includes('Maya'), 'no other family is shown')
    await out(); await signIn(page, who); await page.waitForSelector('[data-test=without-child]'); check((await page.$eval('[data-test=without-child]', e => e.innerText)).includes('Nuwan Test'), 'teacher is reminded to add the child')
    const child = async (name, cls) => { await fill(page, 'name', name); await fill(page, 'dateOfBirth', `${new Date().getFullYear() - 4}-02-01`); await fill(page, 'gender', 'Girl'); await page.waitForFunction(() => document.querySelector('[name=classId]').options.length > 2); await fill(page, 'classId', cls); await fill(page, 'emergencyContact', '0771112223'); await click(page, '[data-test=save]'); await waitText(page, 'The student was added') }
    await page.evaluate(() => [...document.querySelectorAll('[data-test=without-child] a')].find(a => a.innerText.includes('Nuwan')).click()); await page.waitForSelector('#resource-form [name=parentId]'); await page.waitForFunction(() => document.querySelector('[name=parentId]').selectedOptions[0]?.text === 'Nuwan Test'); check(true, 'parent is already chosen'); await child('Sithumi Test', '1')
    await open(page, '/admin/parents'); await page.type('[data-test=search]', 'nuwan'); await page.waitForFunction(() => document.querySelectorAll('[data-test=table] tbody tr').length === 1); await click(page, '[data-test=table] [aria-label^="Add a child for"]'); await page.waitForSelector('#resource-form [name=dateOfBirth]'); await child('Dulan Test', '2')
    await out(); await into('Kite2026'); await page.waitForFunction(() => document.querySelectorAll('[data-test=child-day]').length === 2); const home = await text(page); check(home.includes('Sithumi Test') && home.includes('Dulan Test') && !home.includes('Maya Perera'), 'parent goes straight to their own children')
    await open(page, '/portal/children'); check(await page.$$eval('[data-test=child]', e => e.length) === 2 && !await page.$('main form, main input, main [data-test=edit]') && !/add a child/i.test(await text(page)), 'parent cannot add or change a child')
    await out(); await signIn(page, who)
    await open(page, '/admin/attendance'); await waitText(page, 'Sithumi Test'); check(true, 'new child is on the attendance sheet')
    await open(page, '/admin/announcements?new=1'); await page.waitForSelector('#resource-form'); await fill(page, 'title', 'Bring a paper boat'); await fill(page, 'body', 'We float them tomorrow.'); await click(page, '[data-test=save]'); await waitText(page, 'The announcement was added')
    await open(page, '/admin/parents'); await page.type('[data-test=search]', 'nuwan'); await page.waitForFunction(() => document.querySelectorAll('[data-test=table] tbody tr').length === 1); await click(page, '[data-test=table] [data-test=edit]'); await fill(page, 'password', 'Boat2027'); await click(page, '[data-test=save]'); await page.waitForSelector('[data-test=handover]')
    await out(); await into('Kite2026'); await waitText(page, 'do not match'); await into('Boat2027'); await page.waitForFunction(() => location.pathname === '/portal'); check(true, 'teacher can set a new password')
    await page.waitForSelector('[data-test=newest]'); check((await page.$eval('[data-test=newest]', e => e.innerText)).includes('Bring a paper boat'), 'announcement is on the parent home'); await page.waitForFunction(() => document.querySelector('[data-test=day]').innerText.includes('Bring a paper boat')); check(true, 'announcement is in the calendar')
    await out(); await signIn(page, who); await open(page, '/admin/parents'); await page.type('[data-test=search]', 'nuwan'); await page.waitForFunction(() => document.querySelectorAll('[data-test=table] tbody tr').length === 1); await click(page, '[data-test=table] [data-test=edit]'); await fill(page, 'status', 'Inactive'); await click(page, '[data-test=save]'); await waitText(page, 'changes are saved'); await out(); await into('Boat2027'); await waitText(page, 'inactive'); check(true, 'a login can be switched off')
  },
  async phone(page) {
    await page.setViewport({ width: 360, height: 740, isMobile: true, hasTouch: true })
    await signIn(page, 'parent'); await page.waitForFunction(() => !document.querySelector('#splash')); await page.waitForSelector('[data-day]')
    const month = () => page.$eval('[data-test=calendar] h2', e => e.innerText); const before = await month()
    await page.$eval('[data-day]', (el) => { const fire = (type, x) => el.dispatchEvent(new TouchEvent(type, { bubbles: true, changedTouches: [new Touch({ identifier: 1, target: el, clientX: x, clientY: 300 })] })); fire('touchstart', 300); fire('touchend', 100) })
    await page.waitForFunction(b => document.querySelector('[data-test=calendar] h2').innerText !== b, {}, before); check(true, 'swipe changes the month')
    check(await page.$$eval('[data-test=tabs] a, [data-test=tabs] button', e => e.length === 5 && e.every(x => x.getBoundingClientRect().height >= 48)), 'large tab bar')
    await page.evaluate(() => [...document.querySelectorAll('[data-test=tabs] a')].find(a => a.innerText.includes('Children')).click()); await page.waitForFunction(() => location.pathname === '/portal/children' && document.querySelector('[data-test=child]')); check(true, 'tab bar navigates')
    await click(page, '[aria-label="Open menu"]'); await page.waitForSelector('aside[role=dialog]'); await page.evaluate(() => [...document.querySelectorAll('aside a')].find(a => a.innerText.includes('Attendance')).click()); await page.waitForFunction(() => location.pathname === '/portal/attendance' && !document.querySelector('aside[role=dialog]')); check(true, 'phone menu')
    await open(page, '/portal'); await click(page, '[data-test=logout]').catch(() => page.$eval('[data-test=logout]', e => e.click())); await page.waitForFunction(() => location.pathname === '/'); await signIn(page, 'teacher'); await open(page, '/admin/investments'); await waitText(page, 'Maya Perera')
    await page.$eval('[data-test=sheet] input[type=number]', (e) => { e.value = '50'; e.dispatchEvent(new Event('input', { bubbles: true })) }); await click(page, '[data-test=save-bar]'); await waitText(page, 'Weekly amounts saved'); check(true, 'save bar on a phone')
  },
  async splash(page) {
    for (const visit of ['first visit', 'refresh']) {
      if (visit === 'refresh') await page.reload({ waitUntil: 'domcontentloaded' }); else await page.goto(page.stack.base + '/', { waitUntil: 'domcontentloaded' })
      check(await page.evaluate(() => { const s = document.querySelector('#splash'); return !!s && document.elementFromPoint(innerWidth / 2, innerHeight / 2).closest('#splash') === s }), `splash covers the page on ${visit}`)
      await page.waitForFunction(() => !document.querySelector('#splash')); check(true, `splash leaves after ${visit}`)
    }
    await page.evaluate(() => [...document.querySelectorAll('header a')].find(a => a.innerText === 'Gallery').click()); await page.waitForFunction(() => location.pathname === '/gallery'); check(!await page.$('#splash'), 'no splash between pages')
    await signIn(page, 'parent'); await page.reload({ waitUntil: 'domcontentloaded' }); check(!!await page.$('#splash'), 'splash on a portal refresh'); await page.waitForFunction(() => !document.querySelector('#splash') && document.querySelector('main h1')); check(true, 'portal opens after the splash')
  },
  async theme(page) {
    // A fake clock: the page believes it is the given local time.
    const at = async (hour, minute) => {
      const script = await page.evaluateOnNewDocument((h, m) => {
        const Real = Date; const start = Real.now(); const base = new Real(); base.setHours(h, m, 0, 0); const shift = base.getTime() - start
        window.Date = class extends Real { constructor(...args) { if (args.length) super(...args); else super(Real.now() + shift) } static now() { return Real.now() + shift } }
      }, hour, minute)
      await open(page, '/'); await page.removeScriptToEvaluateOnNewDocument(script.identifier)
      return page.evaluate(() => document.documentElement.classList.contains('dark'))
    }
    check(await at(6, 20) === true, 'dark at 6.20 am'); check(await at(6, 35) === false, 'light at 6.35 am'); check(await at(16, 55) === false, 'light at 4.55 pm'); check(await at(17, 5) === true, 'dark at 5.05 pm')
    await click(page, '[data-test=theme]'); await click(page, '[data-test=theme-light]'); check(await page.evaluate(() => !document.documentElement.classList.contains('dark')), 'manual light')
    check(await at(22, 0) === false, 'manual choice is kept at night'); await click(page, '[data-test=theme]'); await click(page, '[data-test=theme-auto]'); check(await page.evaluate(() => document.documentElement.classList.contains('dark')), 'back to automatic')
  },
  async workbench(page) {
    await signIn(page, 'admin'); await open(page, '/workbench'); await page.waitForSelector('[data-test=tasks] [role=checkbox]'); await new Promise(r => setTimeout(r, 400))
    await click(page, '[data-test=tasks] [role=checkbox]'); await page.waitForFunction(() => document.querySelector('[data-test=task-count]').innerText.startsWith('1/')); await page.waitForFunction(() => /^1\s*stars/.test(document.querySelector('[data-test=stars]').innerText)); check(true, 'finishes a task')
    await open(page, '/workbench'); await page.waitForFunction(() => document.querySelector('[data-test=task-count]').innerText.startsWith('1/')); check(true, 'progress is kept')
    await open(page, '/workbench/words/1'); const total = Number((await text(page)).match(/1 of (\d+)/)[1])
    for (let i = 0; i < total; i++) { await click(page, '[data-test=next-word]'); await new Promise(r => setTimeout(r, 60)) }
    await page.waitForSelector('[data-test=finish]'); check(true, 'word cards')
    await click(page, '[data-mode=listen]')
    for (let i = 0; i < 6; i++) { await page.waitForFunction(n => document.querySelector('[role=progressbar]')?.getAttribute('aria-valuenow') === String(n), {}, i); const word = await page.$eval('h2 span', e => e.innerText); await click(page, `[data-word="${word}"]`) }
    await page.waitForSelector('[data-test=finish]'); check(true, 'find the picture game')
    await click(page, '[data-mode=match]'); await page.waitForSelector('[data-pair]')
    const pairs = [...new Set(await page.$$eval('[data-pair]', e => e.map(x => x.dataset.pair)))]
    for (const [i, pair] of pairs.entries()) { await page.$$eval(`[data-pair="${pair}"]`, e => e.forEach(x => x.click())); if (i < pairs.length - 1) await waitText(page, `${i + 1} of ${pairs.length} pairs`) }
    await page.waitForSelector('[data-test=finish]'); check(true, 'match game')
    await click(page, '[data-mode=spell]')
    const pictures = { පූසා: 'cat', බල්ලා: 'dog', අලියා: 'elephant', මාළුවා: 'fish', කුරුල්ලා: 'bird', හාවා: 'rabbit', එළදෙන: 'cow', සමනලයා: 'butterfly' }
    for (let i = 1; i <= 5; i++) { await waitText(page, `Word ${i} of 5`); const word = pictures[await page.$$eval('main p[lang=si]', e => e.at(-1).innerText.trim())]; for (const letter of word) { await page.$$eval(`[data-letter="${letter}"]`, e => e.find(x => !x.disabled).click()); await new Promise(r => setTimeout(r, 30)) } }
    await page.waitForSelector('[data-test=finish]'); check(true, 'spelling game')
    await open(page, '/workbench/play/6'); for (let i = 0; i < 5; i++) { await page.waitForFunction(() => document.querySelector('[data-count]') && !document.querySelector('[data-answer].pop-in')); const count = await page.$eval('[data-count]', e => e.dataset.count); await click(page, `[data-answer="${count}"]`); await page.waitForFunction(() => document.querySelector('[data-answer].pop-in')); await new Promise(r => setTimeout(r, 1250)) }
    await page.waitForSelector('[data-test=finish]'); check(true, 'counting game')
    await open(page, '/workbench/play/1'); const canvas = await page.waitForSelector('[data-test=canvas]'); await page.waitForFunction(() => !document.querySelector('#splash')); await canvas.scrollIntoView(); await new Promise(r => setTimeout(r, 400)); const box = await canvas.boundingBox()
    const painted = () => page.$eval('[data-test=canvas]', c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some(Boolean))
    await page.mouse.move(box.x + 200, box.y + 200); await page.mouse.down(); await page.mouse.move(box.x + 320, box.y + 260, { steps: 6 }); await page.mouse.up(); check(await painted(), 'colouring draws'); await click(page, '[aria-label=Undo]'); check(!await painted(), 'undo')
    await click(page, '[data-test=finish-drawing]'); await page.waitForSelector('[data-test=finish]'); check(true, 'colouring finishes')
    await open(page, '/workbench/play/7'); while (!await page.$('[data-test=finish]')) { await click(page, '[data-test=story-next]'); await new Promise(r => setTimeout(r, 80)) } check(true, 'story')
  },
  async teacher(page, who = 'teacher') {
    const school = (offset = 0) => new Date(Date.now() + 5.5 * 36e5 + offset * 864e5).toISOString().slice(0, 10)
    let day = school(); for (let i = 1; [0, 6].includes(new Date(day).getUTCDay()); i++) day = school(-i)
    await signIn(page, who); await open(page, '/admin'); await page.waitForSelector('[data-test=jobs] li'); check(await page.$$eval('[data-test=teacher-bench] a.tile', e => e.length) === 8, `${who} has the teacher shortcuts`)
    const childRow = (name, run, arg) => page.$$eval('[data-test=sheet] li', (rows, n, code, a) => { const row = rows.find(r => r.innerText.includes(n)); return (0, eval)(code)(row, a) }, name, run.toString(), arg)
    const type = (row, v) => { const set = (el, value) => { el.value = value; el.dispatchEvent(new Event('input', { bubbles: true })) }; set(row.querySelector('input[aria-label^=Note]'), v.note); if (v.amount) set(row.querySelector('input[type=number]'), v.amount) }
    await open(page, '/admin/attendance'); await waitText(page, 'Maya Perera')
    if (day !== school()) { await page.$eval('[name=date]', (e, v) => { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })) }, day); await waitText(page, 'Maya Perera') }
    if (await page.$('[data-test=mark-all]')) await click(page, '[data-test=mark-all]')
    await childRow('Maya Perera', row => row.querySelector('input[value=Absent]').click()); await childRow('Maya Perera', type, { note: 'Has a cold' })
    await click(page, '[data-test=save-sheet]'); await waitText(page, 'Attendance saved for'); check(true, 'attendance saved')
    await click(page, '[data-class="2"]'); await waitText(page, 'Amelia Perera'); check(true, 'attendance class switch')
    await open(page, '/admin/investments'); await waitText(page, 'Maya Perera'); await childRow('Maya Perera', type, { note: 'Coins', amount: '175' }); await page.waitForFunction(() => document.querySelector('[data-test=total]').innerText === 'Rs. 175'); await click(page, '[data-test=save-sheet]'); await waitText(page, 'Weekly amounts saved for 1'); check(true, 'investment saved')
    await open(page, '/admin/tasks?new=1'); await page.waitForSelector('#resource-form'); await fill(page, 'title', 'Clap ten times'); await fill(page, 'link', 'word-2'); await click(page, '[data-test=save]'); await waitText(page, 'The task was added'); check(true, 'task added')
    await open(page, '/admin/words?new=1'); await page.waitForSelector('#resource-form'); await fill(page, 'title', 'Food'); await fill(page, 'words', 'rice | බත්'); await click(page, '[data-test=save]'); check((await text(page)).includes('Add at least 4 lines'), 'word list is checked')
    await fill(page, 'words', 'rice | බත් | 🍚\negg | බිත්තර | 🥚\nmilk | කිරි | 🥛\nbread | පාන් | 🍞'); await click(page, '[data-test=save]'); await waitText(page, 'The word set was added'); check(true, 'word set added')
    await open(page, '/admin/play?new=1'); await page.waitForSelector('#resource-form'); await fill(page, 'type', 'Story'); await fill(page, 'title', 'The red kite'); await fill(page, 'items', 'A red kite flies. | රතු සරුංගලයක්. | 🪁'); await click(page, '[data-test=save]'); await waitText(page, 'The play activity was added'); check(true, 'play activity added')
    await open(page, '/admin/calendar'); await click(page, `[data-day="${school()}"]`); await click(page, '[data-test=add-on-day]'); await page.waitForSelector('#resource-form'); check(await page.$eval('[name=date]', e => e.value) === school(), 'calendar fills in the day'); await fill(page, 'title', 'Kite flying'); await click(page, '[data-test=save]'); await page.waitForFunction(() => document.querySelector('[data-test=calendar]').innerText.includes('Kite flying')); check(true, 'calendar entry')
    await open(page, '/admin/updates?new=1'); await page.waitForSelector('#resource-form'); await fill(page, 'title', 'We sang loudly'); await fill(page, 'classId', '1'); await fill(page, 'body', 'Everyone joined in.'); await click(page, '[data-test=save]'); await waitText(page, 'The update was added'); check(true, 'daily update')
    await open(page, '/admin/accounts'); check((new URL(page.url()).pathname === '/admin') === (who === 'teacher'), 'only the admin opens staff logins')
    // The parent sees what the teacher entered, and finished tasks travel back.
    await click(page, '[data-test=logout]'); await page.waitForFunction(() => location.pathname === '/'); await signIn(page, 'parent')
    const maya = async () => { await page.evaluate(() => [...document.querySelectorAll('main button')].find(b => b.innerText.trim() === 'Maya').click()) }
    await open(page, '/portal/attendance'); await maya(); await waitText(page, 'Has a cold'); check(true, 'parent sees attendance')
    await open(page, '/portal/investment'); await maya(); await page.waitForFunction(() => document.querySelector('[data-test=investments]').innerText.includes('Rs. 175')); check(!/pay now|card number/i.test(await text(page)), 'parent sees investment, no payment option')
    await open(page, '/portal/updates'); await waitText(page, 'We sang loudly'); await open(page, '/portal'); await waitText(page, 'Kite flying'); check(true, 'parent sees update and calendar')
    await open(page, '/workbench'); await waitText(page, 'Clap ten times'); await waitText(page, 'The red kite'); await waitText(page, 'Food'); await new Promise(r => setTimeout(r, 400)); await click(page, '[aria-label="Clap ten times"]'); await page.waitForFunction(() => document.querySelector('[data-test=task-count]').innerText.startsWith('1/')); check(true, 'child finishes the new task'); await new Promise(r => setTimeout(r, 300))
    await open(page, '/portal'); await click(page, '[data-test=logout]'); await page.waitForFunction(() => location.pathname === '/'); await signIn(page, who); await waitText(page, 'Clap ten times'); const row = await page.$$eval('[data-test=teacher-bench] li', e => e.find(x => x.innerText.includes('Clap ten times')).innerText.replace(/\s+/g, ' ')); check(/ 1\/\d+$/.test(row), `teacher sees the finished task: ${row}`)
  },
  async sections(page) {
    const add = async (fields) => { await open(page, '/admin/sections?new=1'); await page.waitForSelector('#resource-form'); for (const [k, v] of Object.entries(fields)) await fill(page, k, v); await click(page, '[data-test=save]'); await waitText(page, 'The section was added') }
    const out = async () => { await open(page, '/portal'); await page.$eval('[data-test=logout]', e => e.click()); await page.waitForFunction(() => location.pathname === '/') }
    const order = () => page.$$eval('[data-test=table] tbody tr td:first-child', e => e.map(x => x.innerText.trim()))
    const act = (label, name) => click(page, `[data-test=table] [aria-label="${label} ${name}"]`)
    await signIn(page, 'admin'); await open(page, '/admin/sections?new=1'); await page.waitForSelector('#resource-form'); await click(page, '[data-test=save]'); check(await page.$$eval('#resource-form [aria-invalid=true]', e => e.length) === 2, 'section form checks')
    await add({ title: 'Rainy day club', kind: 'Cards', showOn: 'Both', items: 'Paper boats | Fold and float | ⛵\nPuddle walk | Bring boots | 🥾' }); await add({ title: 'Only for parents', kind: 'Notice', showOn: 'Parents’ home', text: 'Please label every bottle.' }); await add({ title: 'Come and try', kind: 'Play activities', showOn: 'Main home page', playType: 'Colouring', buttonPage: '/workbench' }); check(true, 'admin adds sections')
    await out(); await page.waitForFunction(() => document.body.innerText.includes('Rainy day club')); const home = await text(page); check(home.includes('Puddle walk') && home.includes('Come and try') && !home.includes('Only for parents') && !home.includes('Try this at home'), 'main home shows its own sections only')
    await page.waitForFunction(() => !document.querySelector('#splash')); await page.evaluate(() => [...document.querySelectorAll('[data-test=custom-section] button')].find(b => b.innerText.includes('Colour the butterfly')).click()); await page.waitForSelector('[data-test=members-only]'); check(true, 'visitors are invited before an activity opens')
    await signIn(page, 'parent'); await waitText(page, 'Only for parents'); const mine = await text(page); check(mine.includes('Rainy day club') && mine.includes('Try this at home') && !mine.includes('Come and try'), 'parents home shows its own sections')
    // A teacher manages everything the admin made.
    await out(); await signIn(page, 'teacher'); await open(page, '/admin/sections'); await page.waitForFunction(() => document.querySelectorAll('[data-test=table] tbody tr').length === 13); const before = await order(); await act('Move down', before[0]); await page.waitForFunction(t => document.querySelector('[data-test=table] tbody tr:nth-child(2)').innerText.includes(t), {}, before[0]); check(true, 'teacher moves a section')
    await act('Unpublish', 'A day at SRS'); await page.waitForFunction(() => document.body.innerText.includes('Hidden from the website')); await act('Delete', 'A day at SRS'); await waitText(page, 'Hide it instead'); check(true, 'ready-made sections can be hidden, not deleted')
    await page.type('[data-test=search]', 'rainy'); await page.waitForFunction(() => document.querySelectorAll('[data-test=table] tbody tr').length === 1); await click(page, '[data-test=table] [data-test=edit]'); await fill(page, 'title', 'Sunny day club'); await click(page, '[data-test=save]'); await waitText(page, 'Your changes are saved'); check(true, 'teacher edits a section made by the admin')
    await open(page, '/'); await page.waitForFunction(() => document.body.innerText.includes('Sunny day club') && !document.querySelector('#day-tab-0')); check((await page.$$eval('main .h-section', e => e.map(x => x.innerText))).slice(0, 2).join() === [before[1], before[0]].join(), 'order and hidden sections follow on the home page')
    for (const key of ['programs', 'classes', 'activities', 'staff', 'gallery', 'gallery-categories', 'testimonials', 'content', 'messages', 'notifications', 'words', 'play', 'parents', 'students']) { await open(page, `/admin/${key}`); check(new URL(page.url()).pathname === `/admin/${key}`, `teacher manages ${key}`) }
    for (const key of ['accounts', 'settings']) { await open(page, `/admin/${key}`); check(new URL(page.url()).pathname === '/admin', `${key} is for the admin only`) }
    // The admin makes a teacher login and later sets a new password.
    await out(); await signIn(page, 'admin'); await open(page, '/admin/accounts?new=1'); await page.waitForSelector('#resource-form'); await fill(page, 'name', 'Nadee Test'); await fill(page, 'email', 'nadee@mail.example'); await fill(page, 'role', 'Teacher'); await fill(page, 'password', 'Lotus2026'); await click(page, '[data-test=save]'); await page.waitForSelector('[data-test=handover]')
    await open(page, '/admin/accounts'); await page.type('[data-test=search]', 'nadee'); await page.waitForFunction(() => document.querySelectorAll('[data-test=table] tbody tr').length === 1); await click(page, '[data-test=table] [data-test=edit]'); await fill(page, 'password', 'Lotus2027'); await click(page, '[data-test=save]'); await page.waitForSelector('[data-test=handover]')
    await out(); await open(page, '/login'); await fill(page, 'email', 'nadee@mail.example'); await fill(page, 'password', 'Lotus2027'); await click(page, '[data-test=login-form] button[type=submit]'); await page.waitForSelector('[data-test=teacher-bench]'); check(true, 'admin makes a teacher login and resets its password')
  },
  async photos(page, who = 'teacher') {
    // One small picture in every common format. HEIC cannot be written here, so it is checked by hand.
    const { default: sharp } = await import('sharp')
    const dir = await mkdtemp(path.join(tmpdir(), 'srs-photos-')); const files = []
    const base = () => sharp({ create: { width: 1400, height: 900, channels: 3, background: '#3E9BDB' } })
    for (const type of ['jpeg', 'png', 'webp', 'gif', 'avif', 'tiff']) { const file = path.join(dir, `photo-${type}.${type}`); await base()[type]().toFile(file); files.push(file) }
    const svg = path.join(dir, 'photo-svg.svg'); await writeFile(svg, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 30"><rect width="40" height="30" fill="#FBC93D"/></svg>'); files.push(svg)
    const bmp = Buffer.alloc(54 + 16); bmp.write('BM'); bmp.writeUInt32LE(70, 2); bmp.writeUInt32LE(54, 10); bmp.writeUInt32LE(40, 14); bmp.writeInt32LE(2, 18); bmp.writeInt32LE(2, 22); bmp.writeUInt16LE(1, 26); bmp.writeUInt16LE(24, 28); bmp.fill(150, 54); const bmpFile = path.join(dir, 'photo-bmp.bmp'); await writeFile(bmpFile, bmp); files.push(bmpFile)
    const bad = path.join(dir, 'notes.jpg'); await writeFile(bad, 'not a picture')
    await signIn(page, who); await open(page, '/admin/gallery'); const input = await page.waitForSelector('[data-test=photo-uploader] input[type=file]'); await input.uploadFile(...files, bad)
    await waitText(page, 'notes.jpg could not be opened'); await page.waitForFunction(n => document.querySelectorAll('[data-test=new-photo]').length === n, {}, files.length); check(true, 'every image type opens')
    check(await page.$$eval('[data-test=new-photo] img', e => e.every(x => x.src.startsWith('data:image/webp') && x.naturalWidth > 1 && x.naturalWidth <= 1000)), 'photos are made smaller')
    await click(page, '[data-test=save-photos]'); await waitText(page, 'Choose a category'); await fill(page, 'photoCategory', '2'); await fill(page, 'photoConsent', true); await click(page, '[data-test=save-photos]'); await waitText(page, `${files.length} photos added`); check(true, 'teacher uploads many photos')
    await open(page, '/gallery'); await waitText(page, 'photo bmp'); const month = new Date(Date.now() + 5.5 * 36e5).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
    check(await page.$eval('[data-test=gallery-group]', e => e.innerText) === month && (await page.$eval('[data-test=gallery] li', e => e.innerText)).includes('photo'), 'newest photos come first, by month')
    await click(page, '[data-test=by-week]'); await page.waitForFunction(() => document.querySelector('[data-test=gallery-group]').innerText === 'This week'); check(await page.$$eval('[data-test=gallery-group]', e => e.length) >= 2, 'gallery by week')
    await click(page, '[data-test=gallery] li:nth-child(2) button'); await page.waitForSelector('[role=dialog] img'); check(true, 'the right photo opens')
  },
  // The admin can do every teacher task.
  adminDaily: page => flows.teacher(page, 'admin'),
  adminFamily: page => flows.family(page, 'admin'),
  adminPhotos: page => flows.photos(page, 'admin'),
  async admin(page) {
    await signIn(page, 'teacher'); await open(page, '/admin'); const links = () => page.$$eval('aside a, nav a', e => [...new Set(e.map(a => a.getAttribute('href')).filter(h => h?.startsWith('/admin')))]); const teacherPages = await links(); await page.$eval('[data-test=logout]', e => e.click()); await page.waitForFunction(() => location.pathname === '/')
    await signIn(page, 'admin'); await open(page, '/admin'); const adminPages = await links(); check(teacherPages.length > 5 && teacherPages.every(h => adminPages.includes(h)), 'the admin menu has every teacher page')
    await open(page, '/admin/events'); await page.waitForSelector('[data-test=table] tbody tr')
    await click(page, '[data-test=add]'); await page.waitForSelector('#resource-form'); await click(page, '[data-test=save]'); check(await page.$$eval('#resource-form [aria-invalid=true]', e => e.length) >= 5, 'event form validates')
    const date = new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10)
    for (const [k, v] of Object.entries({ title: 'Zebra Picnic', date, category: 'Outing', startTime: '09:00', endTime: '11:00', location: 'City zoo', description: 'A day with zebras.' })) await fill(page, k, v)
    await page.evaluate(() => { document.querySelector('#resource-form details').open = true; document.querySelector('[aria-label="Use photo leaves"]').click() }); await click(page, '[data-test=save]'); await waitText(page, 'The event was added.')
    await page.type('[data-test=search]', 'zebra'); await page.waitForFunction(() => document.querySelectorAll('[data-test=table] tbody tr').length === 1); check(true, 'create and search')
    await open(page, '/events'); await waitText(page, 'Zebra Picnic'); check(true, 'new event is on the website')
    await open(page, `/events/zebra-picnic-${date}`); await waitText(page, 'Add to my calendar'); check((await text(page)).includes('Zebra Picnic'), 'new event page opens')
    await open(page, '/admin/events'); await page.waitForSelector('[data-test=table] tbody tr'); await page.type('[data-test=search]', 'zebra'); await page.waitForFunction(() => document.querySelectorAll('[data-test=table] tbody tr').length === 1)
    await click(page, '[data-test=table] [data-test=toggle]'); await waitText(page, 'Draft'); check(true, 'unpublish'); await click(page, '[data-test=table] [data-test=edit]'); await fill(page, 'title', 'Zebra Party'); await click(page, '[data-test=save]'); await waitText(page, 'Zebra Party'); check(true, 'edit')
    const calls = []; page.on('request', q => { if (q.url().includes('/api/')) calls.push(`${q.method()} ${new URL(q.url()).pathname}`) }); await click(page, '[data-test=table] [data-test=delete]'); await click(page, '[data-test=confirm]'); await waitText(page, 'No matches'); check(calls.some(c => /^POST \/api\/events\/\d+\/delete$/.test(c)) && !calls.some(c => c.startsWith('DELETE')), `delete is a POST: ${calls.join()}`)
    check(await sql(page.stack.database, "SELECT isActiveStatus FROM Events WHERE Title = 'Zebra Party'") === '0', 'the deleted row stays with isActiveStatus = 0'); check(await sql(page.stack.database, "SELECT CONCAT(CreatedBy, '|', UpdatedBy, '|', DeletedBy) FROM Events WHERE Title = 'Zebra Party'") === 'School Admin|School Admin|School Admin', 'the name is saved with every change'); check(await sql(page.stack.database, "SELECT COUNT(*) FROM sys.tables t WHERE NOT EXISTS (SELECT 1 FROM sys.columns c WHERE c.object_id = t.object_id AND c.name IN ('isActiveStatus', 'CreatedBy', 'UpdatedBy', 'DeletedBy') HAVING COUNT(*) = 4)") === '0', 'every table has isActiveStatus and the names')
    await open(page, '/admin/students'); await page.waitForSelector('[data-test=table] tbody tr'); const names = () => page.$$eval('[data-test=table] tbody tr td:first-child', e => e.map(x => x.innerText))
    await page.$eval('[data-test=table] th button', e => e.click()); await page.waitForFunction(() => document.querySelector('th[aria-sort=ascending]')); await new Promise(r => setTimeout(r, 400)); const sorted = await names(); check([...sorted].sort((a, b) => a.localeCompare(b)).join() === sorted.join(), 'sort')
    await click(page, '[aria-label="Next page"]'); await waitText(page, 'Page 2 of'); await new Promise(r => setTimeout(r, 300)); check((await names()).join() !== sorted.join(), 'pagination')
    await page.select('[data-test=filter-status]', 'Withdrawn'); await page.waitForFunction(() => document.querySelectorAll('[data-test=table] tbody tr').length === 2); check(true, 'filter')
    await open(page, '/admin/programs'); await page.waitForSelector('[data-test=table] tbody tr'); await click(page, '[data-test=table] [data-test=delete]'); await click(page, '[data-test=confirm]'); await waitText(page, 'cannot be deleted'); check(true, 'linked records are protected')
    // Several teachers per class
    await open(page, '/admin/classes'); await click(page, '[data-test=table] [aria-label="Edit Upper Class"]'); await page.waitForFunction(() => document.querySelectorAll('[name=teacherIds]').length === 4)
    const tick = name => page.evaluate(n => [...document.querySelectorAll('#resource-form fieldset label')].find(l => l.innerText.includes(n)).click(), name)
    await tick('Priyanka'); await click(page, '[data-test=save]'); await waitText(page, 'Choose at least one teacher'); check(true, 'a class needs a teacher'); await tick('Priyanka'); await tick('Nadeesha'); await tick('Sanduni')
    if (process.env.SHOT) for (const [w, h] of [[1280, 900], [375, 800]]) { await page.setViewport({ width: w, height: h }); await page.$eval('#resource-form fieldset', e => e.scrollIntoView({ block: 'center' })); await new Promise(r => setTimeout(r, 400)); await page.screenshot({ path: `${process.env.SHOT}-${w}.png` }) } await page.setViewport({ width: 1280, height: 900 })
    await click(page, '[data-test=save]'); await waitText(page, 'Your changes are saved'); await page.waitForFunction(() => { const t = document.querySelector('[data-test=table]').innerText; return ['Priyanka', 'Nadeesha', 'Sanduni'].every(n => t.includes(n)) }); check(true, 'a class has three teachers')
    await page.evaluate(() => [...document.querySelectorAll('[data-test=table] button')].find(b => b.innerText.includes('Upper Class')).click()); await page.waitForSelector('[data-test=changed-by]'); check((await page.$eval('[data-test=changed-by]', e => e.innerText)).includes('School Admin'), 'a record shows who changed it')
    await open(page, '/admin/testimonials'); await click(page, '[data-test=table] [aria-label="Approve Amaya R."]'); await waitText(page, 'Marked as approved'); await open(page, '/testimonials'); await waitText(page, 'Lovely open morning'); check(true, 'testimonial approval')
    await open(page, '/admin/content'); await fill(page, 'heroTitle', 'Edited Heading'); await click(page, '[data-test=content-form] button[type=submit]'); await waitText(page, 'website text is updated'); await open(page, '/'); await page.waitForFunction(() => document.querySelector('h1').innerText === 'Edited Heading'); check(true, 'content editing')
    await open(page, '/admin/settings'); await fill(page, 'phone', '+94 11 222 3333'); await click(page, '[data-test=settings-form] button[type=submit]'); await waitText(page, 'Settings saved'); await open(page, '/contact'); await waitText(page, '+94 11 222 3333'); check(true, 'settings')
    // The bar at the top, and switching online applications off
    const saveSettings = async (values) => { await open(page, '/admin/settings'); for (const [k, v] of Object.entries(values)) await fill(page, k, v); await click(page, '[data-test=settings-form] button[type=submit]') }
    const bar = async () => { await open(page, '/'); return page.$eval('[data-test=top-bar]', e => `${e.innerText.replace(/\s+/g, ' ')} ${e.querySelector('a')?.getAttribute('href')}`).catch(() => null) }
    const applyLinks = async (urls) => { let n = 0; for (const u of urls) { await open(page, u); n += await page.$$eval('a[href^="/admissions/apply"]', e => e.length) } return n }
    check(/Admissions are open for January \d+\. Apply now \/admissions\/apply/.test(await bar()), 'top bar'); const places = ['/', '/admissions', '/programs/baby-class', '/admin/admissions']; check(await applyLinks(places) >= 5, 'apply links')
    await saveSettings({ admissionsOpen: false }); await waitText(page, 'Settings saved'); check(await bar() === null, 'the apply bar hides while applications are off'); const left = await applyLinks(places); check(left === 0, `no apply links while applications are off: ${left}`); await open(page, '/admissions/apply'); check((await text(page)).includes('Applications are closed'), 'the form is closed')
    await saveSettings({ barText: 'Open day on Friday', barPage: '/events', barLabel: 'See more' }); await waitText(page, 'Settings saved'); check(await bar() === 'Open day on Friday See more /events', 'the admin writes the top bar')
    await saveSettings({ barText: '' }); await waitText(page, 'Write the message'); await saveSettings({ barShow: false }); await waitText(page, 'Settings saved'); check(await bar() === null, 'the bar can be switched off'); await saveSettings({ admissionsOpen: true }); await waitText(page, 'Settings saved'); await open(page, '/admissions/apply'); check(await page.$('[data-test=apply-form]') !== null, 'the form is open again')
    await open(page, '/admin/gallery'); await click(page, '[data-test=add]'); await fill(page, 'title', 'X'); await fill(page, 'published', true); await click(page, '[data-test=save]'); await waitText(page, 'Confirm parental consent before publishing'); check(true, 'gallery needs consent')
    // A login that is no longer valid leads to the sign-in page and back.
    await open(page, '/admin/events'); await sql(page.stack.database, "UPDATE Accounts SET SecurityStamp = 'x' WHERE Role = 'Super Admin'"); await click(page, '[data-test=add]'); await page.type('[data-test=search]', 'a'); await page.waitForFunction(() => location.pathname === '/login' && location.search.includes('events')); await click(page, '[data-test=demo-admin]'); await page.waitForFunction(() => location.pathname === '/admin/events'); check(true, 'an ended login asks to sign in again')
  }
}

const started = Date.now()
await buildApi()
const jobs = []
if (wants('layout')) jobs.push((async () => {
  const stack = await startStack('layout')
  await Promise.all([layout(stack, PUBLIC, null, 3), layout(stack, PORTAL, 'parent', 2), layout(stack, ADMIN, 'admin', 3)])
  check(!stack.problems().length, `layout: server problems ${stack.problems().join(' | ')}`)
  await stack.stop()
})())
if (wants('api')) jobs.push((async () => {
  const stack = await startStack('api')
  const file = fileURLToPath(new URL('../../srs-preschool-backend/tests/api.mjs', import.meta.url))
  await new Promise(resolve => execFile(process.execPath, [file], { env: { ...process.env, API_URL: stack.apiUrl } }, (error, out) => { console.log(out.trim()); check(!error, 'API checks'); resolve() }))
  await stack.stop()
})())
const chosen = Object.entries(flows).filter(([name]) => wants(name, 'flows'))
if (chosen.length) {
  const queue = chosen
  jobs.push(...Array.from({ length: Number(process.env.JOBS) || 4 }, async () => { while (queue.length) await flow(...queue.shift()) }))
}
await Promise.all(jobs)
await browser.close()
console.log(`${passed} checks passed, ${failures.length} failed in ${Math.round((Date.now() - started) / 1000)} seconds`)
process.exit(failures.length ? 1 : 0)
