// Stages the demo A2 exam for Figures 4.19 (invigilator log) and 4.20 (Cambridge English Scale) as on 25/11: three
// candidates with different marks, a pause with a reason, extra time, messages, End now, Writing marked, Speaking
// entered; then screenshots both pages at 1366x768 as the administrator.
// Needs the demo A2 exam untouched (restart the e2e stack's api after shots.cjs). From the repository root:
//   NODE_PATH=src/frontend/node_modules node thesis/doc/report-src/screenshots/stage.cjs thesis/doc/report-src/img setup/exam-package/samples
const { chromium, request, expect } = require('@playwright/test')
const fs = require('fs')
const path = require('path')

const BASE = process.env.BASE ?? 'http://localhost:8090'
const [OUT, SAMPLES] = process.argv.slice(2)
const EXAM = 'Victory demo – A2 Key for Schools'

const ok = async (res, what) => {
  if (!res.ok()) throw new Error(`${what}: ${res.status()} ${await res.text()}`)
  return res.status() === 204 ? null : res.json().catch(() => null)
}
const keysOf = (folder) => {
  const paper = JSON.parse(fs.readFileSync(path.join(SAMPLES, folder, 'paper.json'), 'utf8'))
  return paper.parts.flatMap((p) => p.groups.flatMap((g) => g.questions)).filter((q) => q.answers).map((q) => ({ n: q.number, a: q.answers[0] }))
}
const wrong = (a) => (/^[A-H]$/.test(a) ? (a === 'A' ? 'B' : 'A') : 'xyz')
// Answers with the first `misses` questions wrong.
const answers = (keys, misses) => keys.map((k, i) => ({ questionNumber: k.n, value: i < misses ? wrong(k.a) : k.a }))

async function client(path, body) {
  const ctx = await request.newContext({ baseURL: BASE })
  await ok(await ctx.post(path, { data: body }), `login ${body.username}`)
  return ctx
}

;(async () => {
  const admin = await client('/api/staff/auth/login', { username: 'hoanglong', password: '123456' })
  const examiner = await client('/api/staff/auth/login', { username: 'giamkhao', password: '123456' })
  const exam = (await ok(await admin.get('/api/staff/exams'), 'exams')).find((e) => e.name === EXAM)
  const detail = await ok(await admin.get(`/api/staff/exams/${exam.id}`), 'exam')
  const rw = detail.sections.find((s) => s.title === 'Reading & Writing').id
  const li = detail.sections.find((s) => s.title === 'Listening').id

  await ok(await admin.post(`/api/admin/exams/${exam.id}/candidates`, {
    data: { candidates: [
      { candidateNumber: '0001', firstName: 'Hoàng Long', lastName: 'Trần', seatNo: '1' },
      { candidateNumber: '0002', firstName: 'Minh Anh', lastName: 'Nguyễn', seatNo: '2' },
      { candidateNumber: '0003', firstName: 'Gia Bảo', lastName: 'Lê', seatNo: '3' },
    ] },
  }), 'add candidates')
  const slips = await ok(await admin.get(`/api/staff/exams/${exam.id}/login-slips`), 'slips')
  const people = [
    { number: '0001', rwMisses: 3, writing: [12, 13], liMisses: 2, speaking: 40 },
    { number: '0002', rwMisses: 8, writing: [10, 9], liMisses: 6, speaking: 33 },
    { number: '0003', rwMisses: 15, writing: [7, 6], liMisses: 13, speaking: 22.5 },
  ]
  for (const p of people) {
    const slip = slips.find((s) => s.candidateNumber === p.number)
    p.id = slip.candidateId
    p.api = await client('/api/candidate/auth/login', { username: slip.username, password: slip.password })
    await ok(await p.api.post('/api/candidate/auth/pin', { data: { pin: detail.sessionPin } }), 'pin')
  }
  const act = (section, body) => admin.post(`/api/staff/exams/${exam.id}/sections/${section}/actions`, { data: body }).then((r) => ok(r, body.action))
  const beat = (section) => Promise.all(people.map((p) => p.api.post(`/api/candidate/sections/${section}/heartbeat`)))
  const [c1, c2, c3] = people

  // Reading & Writing.
  const rwKeys = keysOf('a2-key-fs-reading-writing')
  await ok(await admin.post(`/api/staff/exams/${exam.id}/sections/${rw}/announce-start`), 'announce')
  for (const p of people) {
    await ok(await p.api.post(`/api/candidate/sections/${rw}/attempt`), 'start rw')
    await ok(await p.api.put(`/api/candidate/sections/${rw}/responses`, { data: { responses: answers(rwKeys, p.rwMisses) } }), 'answers rw')
    await ok(await p.api.put(`/api/candidate/sections/${rw}/responses`, { data: { responses: [
      { questionNumber: 31, value: 'Hi Sam, I am going to the park on Saturday with my brother. Do you want to come with us? We can play football there.' },
      { questionNumber: 32, value: 'Last weekend I went to the beach with my family. The weather was sunny and we swam in the sea. Then we ate fish at a small restaurant and walked home.' },
    ] } }), 'writing')
  }
  const reason = 'Máy bị treo, khởi động lại trình duyệt'
  await beat(rw)
  await act(rw, { action: 'Pause', candidateIds: [c2.id], reason })
  await new Promise((r) => setTimeout(r, 2000))
  await beat(rw)
  await act(rw, { action: 'Resume', candidateIds: [c2.id] })
  await act(rw, { action: 'AddIncidentTime', candidateIds: [c2.id], minutes: 3, reason })
  await ok(await admin.post(`/api/staff/exams/${exam.id}/messages`, { data: { text: 'Còn 10 phút. Các em kiểm tra lại bài viết.' } }), 'message room')
  await ok(await admin.post(`/api/staff/exams/${exam.id}/messages`, { data: { text: 'Em nhớ viết đủ 25 từ ở câu 31.', candidateIds: [c3.id] } }), 'message one')
  await beat(rw)
  // End now keeps extra time unless it is disregarded: Minh Anh's 3 incident minutes would let her go on.
  await act(rw, { action: 'EndNow', candidateIds: [c1.id, c3.id] })
  await act(rw, { action: 'EndNow', candidateIds: [c2.id], disregardExtraTime: true })

  // Writing, marked by the examiner the scripts were dealt to.
  let results
  await expect(async () => {
    results = await ok(await admin.get(`/api/staff/exams/${exam.id}/results`), 'results')
    const rows = results.candidates ?? results
    expect(rows.filter((r) => r.markingCode).length).toBe(3)
  }).toPass({ timeout: 60_000 })
  await ok(await examiner.get('/api/staff/marking'), 'marking list')
  for (const p of people) {
    const row = (results.candidates ?? results).find((r) => r.candidateId === p.id)
    const attempt = row.sections.find((s) => s.sectionId === rw).attemptId
    await ok(await examiner.post(`/api/staff/attempts/${attempt}/writing-marks`, { data: { questionNumber: 31, score: p.writing[0] } }), 'mark 31')
    await ok(await examiner.post(`/api/staff/attempts/${attempt}/writing-marks`, { data: { questionNumber: 32, score: p.writing[1] } }), 'mark 32')
  }

  // Listening.
  const liKeys = keysOf('a2-key-fs-listening')
  for (const p of people) {
    await ok(await p.api.post(`/api/candidate/sections/${li}/attempt`), 'start li')
    await ok(await p.api.post(`/api/candidate/sections/${li}/audio`), 'audio')
    await ok(await p.api.put(`/api/candidate/sections/${li}/responses`, { data: { responses: answers(liKeys, p.liMisses) } }), 'answers li')
  }
  await beat(li)
  await act(li, { action: 'EndNow', candidateIds: people.map((p) => p.id) })

  // Speaking, then wait for the automatic marking of Listening.
  for (const p of people) {
    await ok(await admin.put(`/api/staff/exams/${exam.id}/candidates/${p.id}/speaking`, { data: { score: p.speaking } }), 'speaking')
  }
  await expect(async () => {
    const rows = await ok(await admin.get(`/api/staff/exams/${exam.id}/results`), 'results')
    expect(rows.every((r) => r.overall != null)).toBe(true)
  }).toPass({ timeout: 60_000 })

  // Screenshots as the administrator.
  const browser = await chromium.launch()
  const page = await (await browser.newContext({ baseURL: BASE, viewport: { width: 1366, height: 768 }, locale: 'en-GB', timezoneId: 'Asia/Ho_Chi_Minh' })).newPage()
  await page.goto('/staff')
  await page.getByLabel('Username').fill('hoanglong')
  await page.getByLabel('Password').fill('123456')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('navigation', { name: 'Staff portal' })).toBeVisible()
  await page.goto(`/staff/exams/${exam.id}/log`)
  await expect(page.getByRole('heading', { name: 'Invigilator log' })).toBeVisible()
  await page.waitForTimeout(800)
  await page.screenshot({ path: path.join(OUT, 'gt-nhat-ky.png') })
  await page.goto(`/staff/exams/${exam.id}/results`)
  await expect(page.getByRole('heading', { name: 'Results' })).toBeVisible()
  await page.waitForTimeout(800)
  await page.screenshot({ path: path.join(OUT, 'ad-thang-diem.png') })
  const rows = await ok(await admin.get(`/api/staff/exams/${exam.id}/results`), 'results')
  console.log(JSON.stringify(rows.map((r) => ({ n: r.candidateNumber, sections: r.sections.map((s) => `${s.rawScore}/${s.maxScore}`), skills: r.skills, overall: r.overall, grade: r.grade, cefr: r.cefr })), null, 1))
  await browser.close()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
