/**
 * End-to-end checks in a real browser.
 * Start the built site first (npm run build, then npm run preview), then: npm run test:e2e
 * Options: BASE_URL, CHROME_PATH; pass "layout" or "flows" to run one part.
 */
import puppeteer from 'puppeteer-core'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'

const BASE = process.env.BASE_URL || 'http://localhost:3000'
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const WIDTHS = [320, 375, 425, 768, 1024, 1440, 1920]
const only = process.argv[2]
const PUBLIC = ['/', '/about', '/programs', '/programs/kindergarten', '/admissions', '/admissions/apply', '/admissions/status', '/gallery', '/activities', '/events', '/events/annual-sports-day', '/staff', '/testimonials', '/contact', '/privacy', '/terms', '/login', '/register', '/no-such-page']
const PORTAL = ['', '/children', '/applications', '/updates', '/announcements', '/events', '/gallery', '/notifications', '/messages', '/account'].map(p => `/portal${p}`)
const ADMIN = ['', '/admissions', '/students', '/parents', '/messages', '/notifications', '/programs', '/classes', '/activities', '/staff', '/updates', '/gallery', '/gallery-categories', '/events', '/announcements', '/testimonials', '/content', '/accounts', '/settings', '/account'].map(p => `/admin${p}`)

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true })
const failures = []
let passed = 0
const check = (ok, name) => { if (ok) passed++; else { failures.push(name); console.log('FAIL', name) } }

async function newPage(context, tag) {
  const page = await context.newPage()
  page.setDefaultTimeout(12000)
  // Poll on a timer: animation frames are paused in tabs that are not in front.
  const wait = page.waitForFunction.bind(page)
  page.waitForFunction = (fn, options, ...args) => wait(fn, { polling: 100, ...options }, ...args)
  page.on('pageerror', error => check(false, `${tag()} page error: ${error.message}`))
  page.on('console', (message) => {
    if (!['error', 'warn'].includes(message.type())) return
    if (/404 \(|google|maps/i.test(message.text() + message.location()?.url)) return
    check(false, `${tag()} console: ${message.text().slice(0, 200)}`)
  })
  await page.setRequestInterception(true)
  page.on('request', request => request.url().startsWith(BASE) || /^(data|blob):/.test(request.url()) ? request.continue() : request.abort('blockedbyclient').catch(() => {}))
  return page
}
const ready = page => page.waitForFunction(() => document.querySelector('#__nuxt')?.__vue_app__ && document.querySelector('h1'))
const open = async (page, url) => { await page.goto(BASE + url, { waitUntil: 'load' }); await ready(page); await new Promise(r => setTimeout(r, 250)) }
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

async function layout(urls, who, workers) {
  const context = await browser.createBrowserContext()
  if (who) { const page = await newPage(context, () => 'login'); await signIn(page, who); await page.close() }
  const queue = [...urls]
  const links = new Set()
  await Promise.all(Array.from({ length: workers }, async () => {
    let url = ''
    const page = await newPage(context, () => url)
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
  for (const link of links) { const response = await fetch(BASE + link); check(response.ok, `link ${link} -> ${response.status}`) }
  await context.close()
}

async function flow(name, run) {
  const context = await browser.createBrowserContext()
  const page = await newPage(context, () => name)
  await page.setViewport({ width: 1280, height: 900 })
  try { await run(page) } catch (error) { check(false, `${name}: ${error.message.slice(0, 200)} at ${page.url()}`) }
  await context.close()
}

const flows = {
  async website(page) {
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
    await open(page, '/programs'); await page.evaluate(() => [...document.querySelectorAll('button')].find(b => b.innerText === '2').click())
    await page.waitForFunction(() => document.querySelectorAll('[data-test=programs] li').length === 3); check(true, 'program age filter')
    await open(page, '/activities'); await click(page, '[data-test=activities] a'); await page.waitForSelector('[role=dialog]'); check(page.url().includes('open='), 'activity dialog')
    await open(page, '/'); await page.evaluate(() => document.querySelector('.reveal').scrollIntoView({ behavior: 'instant', block: 'center' })); await page.waitForFunction(() => getComputedStyle(document.querySelector('.reveal-in')).opacity === '1'); check(true, 'sections appear on scroll')
    await page.$eval('#day-tab-3', e => e.click()); await waitText(page, 'whatever the weather'); check(true, 'day timeline')
    await page.setViewport({ width: 375, height: 800 }); await open(page, '/'); await click(page, 'button[aria-label="Open menu"]'); await page.waitForSelector('[role=dialog] nav')
    await page.evaluate(() => [...document.querySelectorAll('[role=dialog] a')].find(a => a.innerText.includes('Programs')).click())
    await page.waitForFunction(() => location.pathname === '/programs' && !document.querySelector('[role=dialog]')); check(true, 'mobile menu')
  },
  async admission(page) {
    await open(page, '/admissions/apply?program=2')
    await click(page, '[data-test=next]'); check(await page.$('[aria-invalid=true]') !== null, 'apply blocks empty step')
    check(await page.$eval('[name=programId]', e => e.selectedOptions[0].text.includes('Pre-Kindergarten')), 'apply preselects the program')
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
    // The office approves it and enrols the child.
    await signIn(page, 'admissions'); await open(page, '/admin/admissions'); await page.waitForSelector('[data-test=table] tbody tr'); await page.type('[data-test=search]', reference)
    await page.waitForFunction(() => document.querySelectorAll('[data-test=table] tbody tr').length === 1); await click(page, '[data-test=table] tbody button'); await page.waitForSelector('[data-test=admission-detail]')
    await fill(page, 'status', 'Approved'); await page.waitForFunction(() => !document.querySelector('[data-test=save-status]').disabled); await click(page, '[data-test=save-status]'); await click(page, '[data-test=confirm]'); await waitText(page, 'Enrol in a class')
    await page.evaluate(() => { const s = [...document.querySelectorAll('[role=dialog] select')].at(-1); s.selectedIndex = 1; s.dispatchEvent(new Event('change', { bubbles: true })) })
    await page.waitForFunction(() => { const b = [...document.querySelectorAll('button')].find(b => b.innerText === 'Enrol child'); return b && !b.disabled }); await page.evaluate(() => [...document.querySelectorAll('button')].find(b => b.innerText === 'Enrol child').click()); await waitText(page, 'Enrolled as a student'); check(true, 'approve and enrol')
    await open(page, '/admin/programs'); check(new URL(page.url()).pathname === '/admin', 'role blocks other modules')
  },
  async parent(page) {
    await open(page, '/portal'); check(page.url().includes('/login'), 'portal needs sign-in')
    await fill(page, 'email', 'parent@srs.example'); await fill(page, 'password', 'wrong'); await click(page, '[data-test=login-form] button[type=submit]'); await waitText(page, 'do not match'); check(true, 'wrong password refused')
    await signIn(page, 'parent'); await open(page, '/admin'); check(new URL(page.url()).pathname === '/portal', 'parent kept out of admin')
    await open(page, '/portal/notifications'); await click(page, '[data-test=read-all]'); await waitText(page, 'You are up to date'); check(true, 'notifications read')
    await open(page, '/portal/messages'); await fill(page, 'subject', 'Early pick-up'); await fill(page, 'message', 'We will come at noon today.'); await click(page, '[data-test=portal-message] button[type=submit]'); await waitText(page, 'Early pick-up'); check(true, 'portal message')
    await open(page, '/portal/account'); await fill(page, 'name', 'Ruwani Changed'); await click(page, '[data-test=account-form] button[type=submit]'); await page.waitForFunction(() => document.querySelector('header').innerText.includes('Ruwani Changed')); check(true, 'profile saved')
    await click(page, '[data-test=logout]'); await page.waitForFunction(() => location.pathname === '/login')
    await open(page, '/register'); for (const [k, v] of Object.entries({ name: 'New Parent', email: 'new@mail.example', phone: '0770001112', password: 'Sample123', confirm: 'Sample124', terms: true })) await fill(page, k, v)
    await click(page, '[data-test=register-form] button[type=submit]'); check((await text(page)).includes('do not match'), 'password mismatch'); await fill(page, 'confirm', 'Sample123'); await click(page, '[data-test=register-form] button[type=submit]'); await page.waitForFunction(() => location.pathname === '/portal'); await waitText(page, 'No children linked yet'); check(true, 'register')
    const stored = await page.evaluate(() => localStorage.getItem('srs-demo-v1:accounts')); check(!stored.includes('Sample123'), 'registered password is not stored in plain text')
    await click(page, '[data-test=logout]'); await page.waitForFunction(() => location.pathname === '/login'); await fill(page, 'email', 'new@mail.example'); await fill(page, 'password', 'Sample123'); await click(page, '[data-test=login-form] button[type=submit]'); await page.waitForFunction(() => location.pathname === '/portal'); check(true, 'sign in with the new account')
  },
  async admin(page) {
    await signIn(page, 'admin'); await open(page, '/admin/events'); await page.waitForSelector('[data-test=table] tbody tr')
    await click(page, '[data-test=add]'); await page.waitForSelector('#resource-form'); await click(page, '[data-test=save]'); check(await page.$$eval('#resource-form [aria-invalid=true]', e => e.length) >= 5, 'event form validates')
    const date = new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10)
    for (const [k, v] of Object.entries({ title: 'Zebra Picnic', date, category: 'Outing', startTime: '09:00', endTime: '11:00', location: 'City zoo', description: 'A day with zebras.' })) await fill(page, k, v)
    await page.evaluate(() => { document.querySelector('#resource-form details').open = true; document.querySelector('[aria-label="Use photo leaves"]').click() }); await click(page, '[data-test=save]'); await waitText(page, 'The event was added.')
    await page.type('[data-test=search]', 'zebra'); await page.waitForFunction(() => document.querySelectorAll('[data-test=table] tbody tr').length === 1); check(true, 'create and search')
    await open(page, '/events'); await waitText(page, 'Zebra Picnic'); check(true, 'new event is on the website')
    await open(page, `/events/zebra-picnic-${date}`); await waitText(page, 'Add to my calendar'); check((await text(page)).includes('Zebra Picnic'), 'new event page opens')
    await open(page, '/admin/events'); await page.waitForSelector('[data-test=table] tbody tr'); await page.type('[data-test=search]', 'zebra'); await page.waitForFunction(() => document.querySelectorAll('[data-test=table] tbody tr').length === 1)
    await click(page, '[data-test=table] [data-test=toggle]'); await waitText(page, 'Draft'); check(true, 'unpublish'); await click(page, '[data-test=table] [data-test=edit]'); await fill(page, 'title', 'Zebra Party'); await click(page, '[data-test=save]'); await waitText(page, 'Zebra Party'); check(true, 'edit')
    await click(page, '[data-test=table] [data-test=delete]'); await click(page, '[data-test=confirm]'); await waitText(page, 'No matches'); check(true, 'delete')
    await open(page, '/admin/students'); await page.waitForSelector('[data-test=table] tbody tr'); const names = () => page.$$eval('[data-test=table] tbody tr td:first-child', e => e.map(x => x.innerText))
    await page.$eval('[data-test=table] th button', e => e.click()); await page.waitForFunction(() => document.querySelector('th[aria-sort=ascending]')); await new Promise(r => setTimeout(r, 400)); const sorted = await names(); check([...sorted].sort((a, b) => a.localeCompare(b)).join() === sorted.join(), 'sort')
    await click(page, '[aria-label="Next page"]'); await waitText(page, 'Page 2 of'); await new Promise(r => setTimeout(r, 300)); check((await names()).join() !== sorted.join(), 'pagination')
    await page.select('[data-test=filter-status]', 'Withdrawn'); await page.waitForFunction(() => document.querySelectorAll('[data-test=table] tbody tr').length === 2); check(true, 'filter')
    await open(page, '/admin/programs'); await page.waitForSelector('[data-test=table] tbody tr'); await click(page, '[data-test=table] [data-test=delete]'); await click(page, '[data-test=confirm]'); await waitText(page, 'cannot be deleted'); check(true, 'linked records are protected')
    await open(page, '/admin/testimonials'); await click(page, '[data-test=table] [aria-label="Approve Amaya R."]'); await waitText(page, 'Marked as approved'); await open(page, '/testimonials'); await waitText(page, 'Lovely open morning'); check(true, 'testimonial approval')
    await open(page, '/admin/content'); await fill(page, 'heroTitle', 'Edited Heading'); await click(page, '[data-test=content-form] button[type=submit]'); await waitText(page, 'website text is updated'); await open(page, '/'); await page.waitForFunction(() => document.querySelector('h1').innerText === 'Edited Heading'); check(true, 'content editing')
    await open(page, '/admin/settings'); await fill(page, 'phone', '+94 11 222 3333'); await click(page, '[data-test=settings-form] button[type=submit]'); await waitText(page, 'Settings saved'); await open(page, '/contact'); await waitText(page, '+94 11 222 3333'); check(true, 'settings')
    await open(page, '/admin/gallery'); await click(page, '[data-test=add]'); await fill(page, 'title', 'X'); await fill(page, 'published', true); await click(page, '[data-test=save]'); await waitText(page, 'Confirm parental consent before publishing'); check(true, 'gallery needs consent')
    await open(page, '/admin/settings'); await click(page, '[data-test=reset-demo]'); await Promise.all([page.waitForNavigation(), click(page, '[data-test=confirm]')]); check(await page.evaluate(() => !Object.keys(localStorage).some(k => k.startsWith('srs-demo'))), 'reset demo data')
  }
}

const jobs = []
if (only !== 'flows') jobs.push(layout(PUBLIC, null, 3), layout(PORTAL, 'parent', 2), layout(ADMIN, 'admin', 3))
if (only !== 'layout') jobs.push(...Object.entries(flows).map(([name, run]) => flow(name, run)))
await Promise.all(jobs)
await browser.close()
console.log(`${passed} checks passed, ${failures.length} failed`)
process.exit(failures.length ? 1 : 0)
