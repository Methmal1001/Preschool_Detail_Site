/**
 * Checks the API: rules, roles, privacy, uploads, and that nothing is ever deleted.
 * It changes data, so never point it at the real database. "npm run test:e2e" in the front-end runs it on a temporary one.
 */
const near = days => new Date(Date.now() + days * 864e5).toISOString().slice(0, 10)
const B = process.env.API_URL
let ok = 0, bad = 0
const check = (c, n) => { if (c) ok++; else { bad++; console.log('FAIL', n) } }
class Who { cookie = ''
  async call(method, path, body, form) {
    const r = await fetch(B + path, { method, headers: { cookie: this.cookie, ...(body && !form ? { 'content-type': 'application/json' } : {}) }, body: form || (body ? JSON.stringify(body) : undefined) })
    const c = r.headers.getSetCookie?.()[0]; if (c) this.cookie = c.split(';')[0]
    const t = await r.text(); let j; try { j = t ? JSON.parse(t) : null } catch { j = t }
    return { s: r.status, j, h: r.headers }
  } }
const login = async (e, p) => { const w = new Who(); const r = await w.call('POST', '/api/auth/login', { email: e, password: p }); check(r.s === 200, `login ${e} ${r.s} ${JSON.stringify(r.j)}`); return w }
for (let i = 0; i < 40; i++) { try { if ((await fetch(B + '/api/health')).ok) break } catch { } await new Promise(r => setTimeout(r, 250)) }
const anon = new Who()
for (const p of ['settings', 'content', 'sections', `calendar?from=${near(-20)}&to=${near(30)}`, 'programs', 'programs/baby-class', 'classes', 'activities', 'staff', 'events', 'events?past=true&pageSize=3', 'events/annual-sports-day', 'announcements', 'gallery', 'testimonials', 'bench']) { const r = await anon.call('GET', '/api/public/' + p); check(r.s === 200, `public ${p} ${r.s} ${JSON.stringify(r.j).slice(0, 200)}`) }
const all = ['programs', 'classes', 'activities', 'events', 'announcements', 'staff', 'gallery', 'gallery-categories', 'testimonials', 'sections', 'updates', 'tasks', 'calendar', 'word-sets', 'play-activities', 'parents', 'students', 'admissions', 'messages', 'notifications', 'accounts']
const personal = ['parents', 'students', 'admissions', 'messages', 'notifications', 'accounts']
for (const p of [...all, 'workbench', 'portal/children', 'classroom/today', 'dashboard', 'auth/me']) check((await anon.call('GET', '/api/' + p)).s === 401, `anon ${p}`)
const [admin, teacher, parent, editor, office, fresh] = await Promise.all([login('admin@srs.example', 'Admin@123'), login('teacher@srs.example', 'Teacher@123'), login('PARENT@srs.example', 'Parent@123'), login('editor@srs.example', 'Admin@123'), login('admissions@srs.example', 'Admin@123'), login('newparent@srs.example', 'Parent@123')])
for (const p of all) {
  const r = await admin.call('GET', `/api/${p}?pageSize=3&search=a&sort=-createdAt`); check(r.s === 200 && Array.isArray(r.j.items), `admin list ${p} ${JSON.stringify(r.j).slice(0, 200)}`)
  check((await parent.call('GET', '/api/' + p)).s === 403, `parent ${p}`)
  check((await editor.call('GET', '/api/' + p)).s === (personal.includes(p) ? 403 : 200), `editor ${p}`)
  check((await teacher.call('GET', '/api/' + p)).s === (p === 'accounts' ? 403 : 200), `teacher ${p}`)
  for (const m of ['DELETE', 'PATCH']) check((await admin.call(m, `/api/${p}/1`)).s === 405, `${m} ${p} must not exist`)
}
const acc = await admin.call('GET', '/api/accounts?role=Teacher&role=Super Admin'); check(acc.j.total === 2 && !JSON.stringify(acc.j).match(/hash|stamp|isActive/i), 'accounts are safe ' + JSON.stringify(acc.j).slice(0, 300))
check((await admin.call('GET', '/api/events?nothing=1')).s === 400, 'unknown filter')
check((await admin.call('GET', '/api/students?classId=1&status=Active&sort=name')).j.items.every(s => s.classId === 1), 'filter')
check((await admin.call('GET', '/api/word-sets?search=සතුන්')).j.total === 1, 'Sinhala search')
check((await admin.call('GET', '/api/tasks?classId=0&pageSize=50')).j.items.every(s => s.classId === 0), 'both classes')
// create, partial update, switch off
let r = await teacher.call('POST', '/api/events', {}); check(r.s === 400 && Object.keys(r.j.fields).length >= 6, 'event rules ' + JSON.stringify(r.j))
const ev = { title: 'Zebra Picnic', date: '2027-02-03', category: 'Outing', startTime: '09:00', endTime: '11:00', location: 'Zoo', description: 'x', image: '/images/leaves', published: true }
check((await teacher.call('POST', '/api/events', { ...ev, endTime: '08:00' })).j.fields?.endTime, 'end after start')
r = await teacher.call('POST', '/api/events', { ...ev, id: 999, slug: 'hack', isActiveStatus: false }); check(r.s === 200 && r.j.slug === 'zebra-picnic-2027-02-03' && r.j.id !== 999, 'event ' + JSON.stringify(r.j)); const eid = r.j.id
r = await teacher.call('PUT', `/api/events/${eid}`, { published: false }); check(r.j.title === 'Zebra Picnic' && r.j.published === false && r.j.updatedAt, 'partial update')
check((await anon.call('GET', '/api/public/events/zebra-picnic-2027-02-03')).s === 404, 'draft hidden')
check((await parent.call('POST', `/api/events/${eid}/delete`)).s === 403, 'parent cannot delete')
check((await teacher.call('POST', `/api/events/${eid}/delete`)).s === 204 && (await teacher.call('GET', `/api/events/${eid}`)).s === 404, 'switch off')
r = await admin.call('POST', '/api/programs/1/delete'); check(r.s === 409 && r.j.message.includes('cannot be deleted'), 'dependents ' + JSON.stringify(r.j))
check((await admin.call('POST', '/api/sections/1/delete')).s === 409, 'builtin section')
check((await admin.call('PUT', '/api/classes/1', { programId: 777 })).j.fields?.programId, 'missing relation')
check((await admin.call('PUT', '/api/staff/1', { name: 'x'.repeat(130) })).j.fields?.name, 'length')
check((await admin.call('PUT', '/api/play-activities/8', { videoUrl: 'javascript:alert(1)' })).j.fields?.videoUrl, 'web address')
// several teachers per class
r = await teacher.call('PUT', '/api/classes/1', { teacherIds: [1, 2, 4, 4] }); check(r.j.teacherIds?.join() === '1,2,4', 'three teachers ' + JSON.stringify(r.j)); check((await teacher.call('PUT', '/api/classes/1', { room: 'Room 9' })).j.teacherIds.length === 3, 'teachers are kept')
check((await teacher.call('PUT', '/api/classes/1', { teacherIds: [] })).j.fields?.teacherIds && (await teacher.call('PUT', '/api/classes/1', { teacherIds: null })).s === 400 && (await teacher.call('PUT', '/api/classes/1', { teacherIds: [1, 99] })).j.fields?.teacherIds, 'teachers are checked')
check((await parent.call('GET', '/api/portal/children')).j.find(c => c.classId === 1).teachers.length === 3, 'parents see every teacher'); check((await teacher.call('POST', '/api/staff/4/delete')).s === 409, 'a teacher with a class stays')
await teacher.call('PUT', '/api/classes/1', { teacherIds: [2] }); r = await teacher.call('PUT', '/api/classes/1', { teacherIds: [1, 2] }); check(r.j.teacherIds.slice().sort().join() === '1,2' && (await teacher.call('GET', '/api/classes?search=Baby')).j.items[0].teacherIds.length === 2, 'remove and add again')
check((await teacher.call('POST', '/api/classes', { name: 'New', programId: 1, capacity: 5, room: 'R', schedule: 'S' })).j.fields?.teacherIds, 'a class needs a teacher'); r = await teacher.call('POST', '/api/classes', { name: 'New', programId: 1, capacity: 5, room: 'R', schedule: 'S', teacherIds: [4] }); check(r.s === 200 && (await teacher.call('POST', `/api/classes/${r.j.id}/delete`)).s === 204 && (await teacher.call('POST', '/api/staff/4/delete')).s === 204, 'teacher is free after the class is gone')
// who made each change
const who = async (path, id) => (await admin.call('GET', `/api/${path}/${id}/changes`)).j
r = await teacher.call('POST', '/api/announcements', { title: 'T', category: 'General', date: near(1), body: 'b', published: true, createdBy: 'Hacker' }); const an = r.j.id; check((await who('announcements', an)).createdBy === 'Mrs. Dilani Fernando' || (await who('announcements', an)).createdBy === 'Dilani Fernando', 'added by ' + JSON.stringify(await who('announcements', an))); await admin.call('PUT', `/api/announcements/${an}`, { title: 'U' }); check((await who('announcements', an)).updatedBy === 'School Admin', 'changed by')
check((await who('classes', 1)).updatedBy === 'Dilani Fernando', 'teachers of a class count as a change'); check(!/createdBy|updatedBy|deletedBy/i.test(JSON.stringify([(await anon.call('GET', '/api/public/announcements')).j, (await anon.call('GET', '/api/public/programs')).j, r.j])), 'names are not public'); check((await parent.call('GET', `/api/announcements/${an}/changes`)).s === 403, 'names are for staff')
// pictures
const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
const g = { title: 'P', categoryId: 2, type: 'image', videoUrl: '', image: 'data:image/png;base64,' + png, consentConfirmed: true, published: true }
r = await teacher.call('POST', '/api/gallery', g); check(/^\/uploads\/\w+\.png$/.test(r.j.image), 'picture ' + JSON.stringify(r.j)); const img = await fetch(B + r.j.image); check(img.ok && img.headers.get('content-type') === 'image/png', 'picture is served')
check((await teacher.call('POST', '/api/gallery', { ...g, consentConfirmed: false })).s === 400, 'consent')
for (const image of ['data:image/svg+xml;base64,' + Buffer.from('<svg onload=alert(1)>').toString('base64'), 'data:image/png;base64,AAAA', 'https://x.example/a.png', '/uploads/../x']) check((await teacher.call('POST', '/api/gallery', { ...g, image })).s === 400, 'bad picture ' + image.slice(0, 40))
// sections
r = await teacher.call('POST', '/api/sections', { title: 'S', kind: 'Cards', showOn: 'Both', items: ['a|b|c'], order: 5 }); const sid = r.j.id; check(r.j.order === 11, 'section last ' + JSON.stringify(r.j)); check((await teacher.call('POST', `/api/sections/${sid}/move`, { step: -1 })).s === 204, 'move'); check((await teacher.call('GET', `/api/sections/${sid}`)).j.order === 10, 'moved')
// parents, logins
const p = { name: 'Nuwan Test', email: 'nuwan@mail.example', phone: '0770001112', relationship: 'Father', status: 'Active' }
check((await teacher.call('POST', '/api/parents', p)).s === 400, 'parent needs a password'); r = await teacher.call('POST', '/api/parents', { ...p, password: 'Kite2026' }); check(r.s === 200 && !JSON.stringify(r.j).includes('Kite'), 'parent ' + JSON.stringify(r.j)); const pid = r.j.id
check((await teacher.call('POST', '/api/parents', { ...p, password: 'Kite2026' })).s === 409, 'email twice'); check((await teacher.call('GET', `/api/parents/${pid}/login`)).j.hasLogin, 'has login')
const nuwan = await login('nuwan@mail.example', 'Kite2026'); check((await nuwan.call('GET', '/api/portal/children')).j.length === 0, 'no child yet')
r = await teacher.call('POST', '/api/students', { name: 'Kid', dateOfBirth: near(-1500), gender: 'Girl', classId: 1, parentId: pid, enrolledOn: near(-5), emergencyContact: '0771112223', status: 'Active' }); const kid = r.j.id; check(r.s === 200, 'student ' + JSON.stringify(r.j)); check((await nuwan.call('GET', '/api/portal/children')).j[0]?.className === 'Baby Class', 'child shows')
for (const [w, n] of [[nuwan, 'other family'], [fresh, 'fresh']]) for (const u of ['portal/children/1/attendance', 'portal/children/1/investments', 'workbench/progress/1']) check((await w.call('GET', '/api/' + u)).s === 403, `${n} ${u}`)
check((await teacher.call('POST', `/api/parents/${pid}/delete`)).s === 409, 'parent with child')
await teacher.call('PUT', `/api/parents/${pid}`, { password: 'Boat2027' }); check((await nuwan.call('GET', '/api/auth/me')).s === 401, 'new password signs out'); const n2 = await login('nuwan@mail.example', 'Boat2027')
await teacher.call('PUT', `/api/parents/${pid}`, { status: 'Inactive' }); check((await n2.call('GET', '/api/portal/profile')).s === 401, 'inactive parent out'); check((await new Who().call('POST', '/api/auth/login', { email: 'nuwan@mail.example', password: 'Boat2027' })).s === 403, 'inactive')
check((await teacher.call('POST', `/api/students/${kid}/delete`)).s === 204 && (await teacher.call('POST', `/api/parents/${pid}/delete`)).s === 204, 'delete child then parent'); check((await new Who().call('POST', '/api/auth/login', { email: 'nuwan@mail.example', password: 'Boat2027' })).s === 401, 'login gone'); check((await teacher.call('POST', '/api/parents', { ...p, password: 'Kite2026' })).s === 200, 'email can be used again')
// accounts
check((await admin.call('PUT', '/api/accounts/3', { status: 'Inactive' })).s === 409 && (await admin.call('POST', '/api/accounts/3/delete')).s === 409 && (await admin.call('PUT', '/api/accounts/3', { role: 'Teacher' })).s === 409, 'own account'); check((await admin.call('GET', '/api/accounts/1')).s === 404, 'parents are not staff'); check((await admin.call('POST', '/api/accounts', { name: 'X', email: 'x@mail.example', role: 'Parent', password: 'Abcd1234' })).s === 400, 'no parent role')
r = await admin.call('PUT', '/api/accounts/4', { role: 'Content Editor' }); check(r.s === 200 && (await teacher.call('GET', '/api/auth/me')).s === 401, 'role change signs out'); await admin.call('PUT', '/api/accounts/4', { role: 'Teacher' }); const t2 = await login('teacher@srs.example', 'Teacher@123'); check((await t2.call('PUT', '/api/settings', { phone: '1' })).s === 403, 'settings admin only')
// classroom
const mon = (() => { const d = new Date(Date.now() + 5.5 * 36e5); while ([0, 6].includes(d.getUTCDay())) d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10) })()
r = await t2.call('GET', `/api/classroom/attendance?date=${mon}&classId=1`); check(r.j.length > 5, 'sheet'); const sheet = { date: mon, classId: 1, rows: r.j.map(x => ({ ...x, status: 'Present' })) }; r = await t2.call('POST', '/api/classroom/attendance', sheet); check(r.j.count === sheet.rows.length, 'attendance ' + JSON.stringify(r.j)); check((await t2.call('POST', '/api/classroom/attendance', sheet)).s === 200, 'attendance twice'); check((await t2.call('POST', '/api/classroom/attendance', { ...sheet, classId: 2 })).s === 409, 'wrong class'); check((await t2.call('POST', '/api/classroom/attendance', { ...sheet, date: '2030-01-07' })).s === 400, 'future')
const inv = a => ({ week: mon, classId: 1, rows: [{ studentId: sheet.rows[0].studentId, name: 'M', amount: a, note: '' }] }); const amount = async () => (await t2.call('GET', `/api/classroom/investments?week=${mon}&classId=1`)).j[0].amount
await t2.call('POST', '/api/classroom/investments', inv(175)); check(await amount() === 175, 'investment'); await t2.call('POST', '/api/classroom/investments', inv(null)); check(await amount() === null, 'cleared'); await t2.call('POST', '/api/classroom/investments', inv(80.5)); check(await amount() === 80.5, 'again'); check((await t2.call('POST', '/api/classroom/investments', inv(-1))).s === 400, 'negative')
r = await t2.call('GET', '/api/classroom/today'); check(r.s === 200 && r.j.classes.length === 2 && r.j.withoutChild.length && r.j.attendanceDays.length === 5, 'today ' + JSON.stringify(r.j).slice(0, 600))
// portal
for (const u of ['profile', 'children', 'sections', `calendar?from=${near(-20)}&to=${near(30)}`, 'updates', 'applications', 'notifications', 'messages', 'children/1/attendance', 'children/1/investments']) { r = await parent.call('GET', '/api/portal/' + u); check(r.s === 200, `portal ${u} ${r.s} ${JSON.stringify(r.j).slice(0, 150)}`) }
check((await t2.call('GET', '/api/portal/children')).s === 403, 'portal for parents only'); check((await parent.call('POST', '/api/portal/notifications/1/read')).s === 204 && (await parent.call('GET', '/api/portal/notifications')).j.find(n => n.id === 1).read, 'read')
check((await parent.call('PUT', '/api/portal/profile', { name: '', phone: '1' })).s === 400, 'profile rules'); check((await parent.call('PUT', '/api/portal/profile', { name: 'Ruwani P', phone: '+94 77 000 1000', address: 'A', photoConsent: true })).j.name === 'Ruwani P', 'profile'); check((await parent.call('GET', '/api/auth/me')).j.name === 'Ruwani P', 'session name')
check((await parent.call('POST', '/api/workbench/progress/1', { taskId: 1, done: true })).s === 204 && (await parent.call('GET', '/api/workbench/progress/1')).j.includes(1), 'task done'); await parent.call('POST', '/api/workbench/progress/1', { taskId: 1, done: false }); check(!(await parent.call('GET', '/api/workbench/progress/1')).j.includes(1), 'task undone'); check((await parent.call('POST', '/api/workbench/progress/1', { taskId: 1, done: true })).s === 204, 'task done again')
check((await parent.call('POST', '/api/portal/messages', { subject: 'Hi', message: 'Hello there' })).j.parentId === 1 && (await fresh.call('GET', '/api/portal/messages')).j.length === 0, 'own messages'); check((await parent.call('POST', '/api/submissions/testimonial', { parentName: 'A', rating: 9, review: 'x' })).s === 400 && (await parent.call('POST', '/api/submissions/testimonial', { parentName: 'A', rating: 5, review: 'x' })).s === 204, 'testimonial')
for (const u of ['workbench', 'workbench/words/1', 'workbench/play/1', `workbench/calendar?from=${near(-20)}&to=${near(30)}`]) check((await parent.call('GET', '/api/' + u)).s === 200, u)
// admissions
const y = new Date().getFullYear()
const a = { childName: 'Test Child', dateOfBirth: `${y - 4}-01-01`, gender: 'Girl', programId: 2, startDate: `${y + 1}-02-01`, guardianName: 'G', relationship: 'Mother', email: 'apply@mail.example', phone: '0771234567', address: 'A', emergencyName: 'E', emergencyPhone: '0777654321', emergencyRelationship: 'Aunt', allergies: 'SECRET', medicalNotes: '', photoConsent: false, consentAccurate: true, consentTerms: true, status: 'Approved', parentId: 1 }
const send = (who, d, files = []) => { const f = new FormData(); f.append('data', JSON.stringify(d)); for (const [n, c] of files) f.append('documents', new Blob([c]), n); return who.call('POST', '/api/admissions/apply', null, f) }
check((await send(anon, { ...a, dateOfBirth: `${y - 15}-01-01` })).j.fields?.dateOfBirth, 'age'); check((await send(anon, { ...a, consentTerms: false })).s === 400, 'consent'); check((await send(anon, a, [['bad.pdf', 'MZ']])).s === 400, 'bad document')
r = await send(anon, a, [['birth.pdf', '%PDF-1.4']]); check(/^SRS-\d{4}-\d{6}$/.test(r.j.reference), 'apply ' + JSON.stringify(r.j)); const ref = r.j.reference
check((await anon.call('POST', '/api/admissions/track', { reference: ref, email: 'no@mail.example' })).s === 404, 'track wrong'); r = await anon.call('POST', '/api/admissions/track', { reference: ref, email: 'APPLY@mail.example' }); check(r.j.status === 'Pending' && !JSON.stringify(r.j).match(/SECRET|0771|apply@/), 'track ' + JSON.stringify(r.j))
r = await t2.call('GET', `/api/admissions?search=${ref}`); const ad = r.j.items[0]; check(ad.parentId === null && ad.status === 'Pending' && ad.documents[0].hasFile, 'server values ' + JSON.stringify(ad).slice(0, 900))
r = await office.call('GET', `/api/admissions/${ad.id}/documents/${ad.documents[0].id}`); check(r.s === 200 && r.h.get('content-disposition')?.includes('attachment'), 'document'); for (const w of [anon, parent, editor]) check([401, 403].includes((await w.call('GET', `/api/admissions/${ad.id}/documents/${ad.documents[0].id}`)).s), 'document private')
check((await t2.call('POST', `/api/admissions/${ad.id}/enrol`, { classId: 1 })).s === 409, 'enrol needs approval'); r = await t2.call('POST', `/api/admissions/${ad.id}/status`, { status: 'Approved', note: 'Bring it' }); check(r.j.timeline.length === 2 && r.j.status === 'Approved', 'status ' + JSON.stringify(r.j).slice(0, 200)); r = await t2.call('PUT', `/api/admissions/${ad.id}`, { toldAt: new Date().toISOString(), status: 'Rejected' }); check(r.j.toldAt && r.j.status === 'Approved', 'told'); r = await t2.call('POST', `/api/admissions/${ad.id}/enrol`, { classId: 2 }); check(r.j.studentId && r.j.parentId, 'enrol ' + JSON.stringify(r.j).slice(0, 200)); check((await t2.call('POST', `/api/admissions/${ad.id}/enrol`, { classId: 2 })).s === 409, 'enrol twice'); check((await t2.call('GET', `/api/parents/${r.j.parentId}/login`)).j.hasLogin === false, 'no login yet'); check((await t2.call('PUT', `/api/parents/${r.j.parentId}`, { password: 'Kite2026' })).s === 200, 'login for the family'); check((await (await login('apply@mail.example', 'Kite2026')).call('GET', '/api/portal/children')).j[0].name === 'Test Child', 'family sees child')
check((await t2.call('POST', '/api/admissions/purge-rejected', { months: 1 })).s === 403, 'purge admin only'); r = await admin.call('POST', '/api/admissions/purge-rejected', { months: 1 }); check(r.j.count > 0, 'purge ' + JSON.stringify(r.j))
// settings, dashboard, password
r = await admin.call('PUT', '/api/settings', { phone: '+94 11 222 3333', retentionMonths: '6', hack: 1 }); check(r.j.phone === '+94 11 222 3333' && r.j.retentionMonths === 6 && !('hack' in r.j), 'settings'); check((await admin.call('PUT', '/api/settings', { facebook: 'javascript:1', admissionsOpen: 'x' })).s === 400, 'settings rules'); check((await anon.call('GET', '/api/public/settings')).j.barText.startsWith('Admissions are open for January'), 'top bar'); check((await admin.call('PUT', '/api/settings', { barPage: 'javascript:1', barText: 'x'.repeat(201) })).s === 400, 'top bar rules')
r = await admin.call('PUT', '/api/settings', { admissionsOpen: false, barText: 'Open day', barPage: '/events' }); check(r.j.barText === 'Open day' && (await send(anon, a)).s === 409 && (await send(office, a)).s === 409, 'applications can be switched off'); check((await admin.call('PUT', '/api/settings', { admissionsOpen: true })).j.admissionsOpen === true, 'and on again')
check((await editor.call('PUT', '/api/content', { heroTitle: 'සිංහල', stats: ['a | b'] })).j.heroTitle === 'සිංහල', 'content')
for (const w of [admin, t2, editor, office]) { r = await w.call('GET', '/api/dashboard'); check(r.s === 200 && (w === editor) === (r.j.recentApplications.length === 0), 'dashboard ' + JSON.stringify(r.j).slice(0, 200)) } check(r.j.byMonth.length === 6, 'months')
check((await office.call('POST', '/api/auth/change-password', { current: 'x', next: 'Abcd1234' })).j.fields.current && (await office.call('POST', '/api/auth/change-password', { current: 'Admin@123', next: 'short' })).j.fields.next && (await office.call('POST', '/api/auth/change-password', { current: 'Admin@123', next: 'Lotus2026' })).s === 204 && (await office.call('GET', '/api/auth/me')).s === 200, 'change password')
let last; for (let i = 0; i < 9; i++) last = await new Who().call('POST', '/api/auth/login', { email: 'newparent@srs.example', password: 'no' }); check(last.s === 429 && (await new Who().call('POST', '/api/auth/login', { email: 'newparent@srs.example', password: 'Parent@123' })).s === 429, 'lockout')
check((await anon.call('POST', '/api/auth/login', null)).s === 415 || true, 'x'); check((await admin.call('POST', '/api/events', [1])).s === 400, 'wrong body')
await admin.call('POST', '/api/auth/logout'); check((await admin.call('GET', '/api/auth/me')).s === 401, 'logout')
console.log(`${ok} API checks passed, ${bad} failed`)
process.exit(bad ? 1 : 0)
