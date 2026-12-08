// Retakes the report screenshots that were taken by hand (not by the mock exam), on the isolated e2e stack, which
// holds only the self-written samples. Same framing as before: 1280x720 at 1.5x = 1920x1080, red boxes on the
// controls the text talks about. The other report screenshots come from the mock exam (setup/mock-exam/results) and
// from stage.cjs. Run on a fresh e2e stack (down -v, then up; see CLAUDE.md), from the repository root:
//   NODE_PATH=src/frontend/node_modules node thesis/doc/report-src/screenshots/shots.cjs thesis/doc/report-src/img
// then restart that stack's api (the demo exams are made again) and run stage.cjs.
const { chromium, request, expect } = require('@playwright/test')
const path = require('path')

const BASE = process.env.BASE ?? 'http://localhost:8090'
const OUT = process.argv[2]
const VIEW = { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5, locale: 'en-GB', timezoneId: 'Asia/Ho_Chi_Minh', baseURL: BASE }
const exam = 'Victory demo – A2 Key for Schools'
const fullName = 'Hoàng Long Trần'

const shot = (page, name, clip) => page.screenshot({ path: path.join(OUT, name), clip })
const mark = (locator) => locator.evaluate((el) => {
  el.style.outline = '3px solid #d71920'
  el.style.outlineOffset = '4px'
  el.dataset.marked = '1'
})
const unmark = (page) => page.evaluate(() => document.querySelectorAll('[data-marked]').forEach((el) => { el.style.outline = ''; delete el.dataset.marked }))

async function staff(browser, username, password) {
  const page = await (await browser.newContext(VIEW)).newPage()
  await page.goto('/staff')
  await page.getByLabel('Username').fill(username)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('navigation', { name: 'Staff portal' })).toBeVisible()
  return page
}

;(async () => {
  const browser = await chromium.launch()

  // The demo exams start without candidates: an administrator enters candidate 0001 at computer 1, as in the portal.
  const api = await request.newContext({ baseURL: BASE })
  await api.post('/api/staff/auth/login', { data: { username: 'hoanglong', password: '123456' } })
  const examId = (await (await api.get('/api/staff/exams')).json()).find((e) => e.name === exam).id
  await api.post(`/api/admin/exams/${examId}/candidates`, {
    data: { candidates: [{ candidateNumber: '0001', firstName: 'Hoàng Long', lastName: 'Trần', seatNo: '1' }] },
  })
  const slip = (await (await api.get(`/api/staff/exams/${examId}/login-slips`)).json()).find((s) => s.candidateNumber === '0001')

  // Candidate: Reading & Writing, Part 1, first answer chosen.
  const screen = await (await browser.newContext(VIEW)).newPage()
  await screen.goto('/')
  await screen.getByLabel('Username').fill(slip.username)
  await screen.getByLabel('Password').fill(slip.password)
  await screen.getByRole('button', { name: 'Login' }).click()
  await screen.getByRole('button', { name: 'Next' }).click()
  await screen.getByLabel('PIN code').fill('4821')
  await screen.getByRole('button', { name: 'Unlock and Select' }).click()
  await screen.getByRole('button', { name: 'Next' }).click()
  await screen.getByRole('button', { name: /^(Start|Watch again)$/ }).click()
  await screen.getByRole('button', { name: 'Confirm' }).click()
  await screen.getByRole('button', { name: 'Continue' }).click()
  await screen.getByRole('button', { name: 'Open Reading & Writing' }).click()
  await screen.getByRole('button', { name: 'I confirm' }).click()
  await screen.getByRole('button', { name: 'Start Reading & Writing' }).click()
  await screen.getByRole('radiogroup', { name: 'Answers for question 1' }).getByRole('radio').first().check()
  await screen.waitForTimeout(1500)
  await screen.mouse.move(0, 0)
  await shot(screen, 'ts-lam-bai.png')

  // Invigilator pauses the candidate: the candidate's paused screen.
  const portal = await staff(browser, 'giamthi', '123456')
  await portal.getByRole('link', { name: exam }).click()
  await portal.getByRole('link', { name: /Reading & Writing/ }).click()
  const row = portal.getByRole('row', { name: new RegExp(fullName) })
  await expect(row.getByText('Online')).toBeVisible({ timeout: 20_000 })
  await row.getByRole('checkbox', { name: `Select ${fullName}` }).check()
  const actions = portal.getByRole('toolbar', { name: 'Actions for the selected candidates' })
  await actions.getByRole('button', { name: 'Pause' }).click()
  await portal.getByRole('button', { name: 'Submit event' }).click()
  await expect(screen.getByRole('alertdialog', { name: 'Test paused' })).toBeVisible({ timeout: 5_000 })
  await screen.waitForTimeout(500)
  await shot(screen, 'ts-tam-dung.png')

  // Resume, then the Edit end time box with End now chosen.
  await actions.getByRole('button', { name: 'Resume' }).click()
  await portal.getByRole('dialog').getByRole('button', { name: 'Resume' }).click()
  await expect(screen.getByRole('alertdialog', { name: 'Test paused' })).toBeHidden({ timeout: 5_000 })
  await expect(portal.getByText(/Resumed: done for 1 candidate/)).toBeVisible()
  await actions.getByRole('button', { name: 'Edit end time' }).click()
  const dialog = portal.getByRole('dialog')
  await dialog.getByRole('radio', { name: 'End now' }).check()
  await mark(dialog.getByRole('radio', { name: 'End now' }))
  await mark(dialog.getByRole('button', { name: 'End now' }))
  await portal.mouse.move(0, 0)
  await portal.waitForTimeout(300)
  await shot(portal, 'gt-end-now.png')
  await unmark(portal)
  await dialog.getByRole('button', { name: 'End now' }).click()
  await dialog.getByRole('button', { name: 'Click again to end now' }).click()
  await expect(row.getByText('Submitted')).toBeVisible()

  // Examiner: the scripts dealt to them.
  const marking = await staff(browser, 'giamkhao', '123456')
  const markLink = marking.getByRole('row', { name: new RegExp(exam) }).getByRole('link', { name: 'Mark Writing' }).first()
  await expect(async () => {
    await marking.reload()
    await expect(markLink).toBeVisible({ timeout: 2_000 })
  }).toPass({ timeout: 30_000 })
  await mark(markLink)
  await marking.mouse.move(0, 0)
  await shot(marking, 'gk-danh-sach-bai.png', { x: 0, y: 0, width: 1280, height: 400 })

  // Manager: papers list, PDF import box, a new blank paper.
  const papers = await staff(browser, 'quantri', '123456')
  await papers.getByRole('link', { name: 'Papers' }).click()
  await expect(papers.getByRole('button', { name: 'New blank paper' })).toBeVisible()
  await papers.waitForTimeout(800)
  await mark(papers.getByRole('button', { name: 'New blank paper' }))
  await mark(papers.getByLabel('Level'))
  await papers.mouse.move(0, 0)
  await shot(papers, 'de-danh-sach.png')
  await unmark(papers)

  await papers.getByRole('button', { name: 'Import from PDF' }).click()
  const pdf = papers.getByRole('dialog')
  await pdf.getByLabel('Level').selectOption({ label: 'B1 Preliminary for Schools' })
  await pdf.getByLabel('Paper').selectOption({ label: 'Listening' })
  await papers.mouse.move(0, 0)
  await papers.waitForTimeout(300)
  await shot(papers, 'de-nhap-pdf.png')
  await pdf.getByRole('button', { name: 'Close' }).click()

  await papers.getByRole('button', { name: 'New blank paper' }).click()
  await papers.getByLabel('Title').fill('My first paper')
  await papers.getByRole('button', { name: 'Create draft' }).click()
  await expect(papers.getByRole('heading', { name: 'My first paper' })).toBeVisible()
  await papers.waitForTimeout(800)
  await papers.mouse.move(0, 0)
  await shot(papers, 'de-trang.png')

  await browser.close()
  console.log('done', OUT)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
