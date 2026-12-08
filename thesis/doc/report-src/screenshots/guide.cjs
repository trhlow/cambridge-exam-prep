// The 24 pictures of setup/HuongDan_CaiDat_ChayThu.docx (image1.png … image24.png, Hình 1 … Hình 24), taken in the
// order of the guide's scenarios on a fresh e2e stack that also has the first administrator of docker/.env.example:
//   BOOTSTRAP_ADMIN_USERNAME=admin BOOTSTRAP_ADMIN_PASSWORD=change-me-admin-password WEB_PORT=8090 MYSQL_PORT=3307 \
//     docker compose -p examprep-e2e -f docker/docker-compose.yml -f docker/docker-compose.e2e.yml --env-file docker/.env up -d
//   NODE_PATH=src/frontend/node_modules node thesis/doc/report-src/screenshots/guide.cjs <out-dir>
//   python -I thesis/doc/report-src/screenshots/guide_images.py setup/HuongDan_CaiDat_ChayThu.docx <out-dir>
// Same framing as the old pictures (1280x720 at 1.5x; the sign-in cards cut to 680 px wide), red boxes on what to press.
const { chromium, request, expect } = require('@playwright/test')
const path = require('path')

const BASE = process.env.BASE ?? 'http://localhost:8090'
const OUT = process.argv[2]
const VIEW = { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5, locale: 'en-GB', timezoneId: 'Asia/Ho_Chi_Minh', baseURL: BASE }
const A2 = 'Victory demo – A2 Key for Schools'
const B1 = 'Victory demo – B1 Preliminary for Schools'
const fullName = 'Hoàng Long Trần'

const file = (n) => path.join(OUT, `image${n}.png`)
const shot = async (page, n, clip) => {
  await page.mouse.move(0, 0)
  await page.waitForTimeout(400)
  await page.screenshot({ path: file(n), clip })
}
const top = (height) => ({ x: 0, y: 0, width: 1280, height })
/** A sign-in card, 680 px wide, from a little above its top. */
const card = async (page, n, selector, height, above = 85) => {
  const box = await page.locator(selector).first().boundingBox()
  await shot(page, n, { x: box.x + box.width / 2 - 340, y: box.y - above, width: 680, height })
}
const mark = (locator) => locator.first().evaluate((el) => {
  el.style.outline = '3px solid #d71920'
  el.style.outlineOffset = '4px'
  el.dataset.marked = '1'
})
const unmark = (page) => page.evaluate(() => document.querySelectorAll('[data-marked]').forEach((el) => { el.style.outline = ''; delete el.dataset.marked }))

async function staffPage(browser, username, password, n) {
  const page = await (await browser.newContext(VIEW)).newPage()
  await page.goto('/staff')
  await page.getByLabel('Username').fill(username)
  await page.getByLabel('Password').fill(password)
  if (n) {
    await mark(page.getByRole('button', { name: 'Sign in' }))
    await card(page, n, '.st-login-card', 620, 90)
    await unmark(page)
  }
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('navigation', { name: 'Staff portal' })).toBeVisible()
  return page
}

/** The manager enters candidate 0001 at computer 1 (scenario 1, step 1); its login slip. */
async function enter(api, exam) {
  const examId = (await (await api.get('/api/staff/exams')).json()).find((e) => e.name === exam).id
  await api.post(`/api/admin/exams/${examId}/candidates`, {
    data: { candidates: [{ candidateNumber: '0001', firstName: 'Hoàng Long', lastName: 'Trần', seatNo: '1' }] },
  })
  return { examId, slip: (await (await api.get(`/api/staff/exams/${examId}/login-slips`)).json()).find((s) => s.candidateNumber === '0001') }
}

;(async () => {
  const browser = await chromium.launch()
  const api = await request.newContext({ baseURL: BASE })
  await api.post('/api/staff/auth/login', { data: { username: 'quantri', password: '123456' } })
  const a2 = await enter(api, A2)
  const b1 = await enter(api, B1)

  // Hình 1: the staff accounts, seen by the administrator made from docker/.env.
  const bootstrap = await staffPage(browser, 'admin', 'change-me-admin-password')
  await bootstrap.getByRole('link', { name: 'Staff', exact: true }).click()
  await expect(bootstrap.getByRole('heading', { name: 'Staff' })).toBeVisible()
  await shot(bootstrap, 1, top(520))

  // Scenario 1: the candidate (Hình 2–7).
  const screen = await (await browser.newContext(VIEW)).newPage()
  await screen.goto('/')
  await screen.getByLabel('Username').fill(a2.slip.username)
  await screen.getByLabel('Password').fill(a2.slip.password)
  await mark(screen.getByRole('button', { name: 'Login' }))
  await card(screen, 2, '.signin-card', 470)
  await screen.getByRole('button', { name: 'Login' }).click()
  await screen.getByRole('button', { name: 'Next' }).click()
  await screen.getByLabel('PIN code').fill('4821')
  await mark(screen.getByRole('button', { name: 'Unlock and Select' }))
  await card(screen, 3, '.signin-card', 420)
  await screen.getByRole('button', { name: 'Unlock and Select' }).click()
  await screen.getByRole('button', { name: 'Next' }).click()
  await mark(screen.getByRole('button', { name: 'Start' }))
  await card(screen, 4, '.signin-card', 470)
  await screen.getByRole('button', { name: 'Start' }).click()
  await mark(screen.getByRole('button', { name: 'Play test sound' }))
  await mark(screen.getByRole('button', { name: 'Confirm' }))
  await shot(screen, 5)
  await unmark(screen)
  await screen.getByRole('button', { name: 'Confirm' }).click()
  await screen.getByRole('button', { name: 'Continue' }).click()
  await screen.getByRole('button', { name: 'Open Reading & Writing' }).click()
  await mark(screen.getByRole('button', { name: 'I confirm' }))
  await card(screen, 6, '.signin-card', 560)
  await screen.getByRole('button', { name: 'I confirm' }).click()
  await screen.getByRole('button', { name: 'Start Reading & Writing' }).click()
  await screen.getByRole('radiogroup', { name: 'Answers for question 1' }).getByRole('radio').first().check()
  await screen.waitForTimeout(1500)
  await shot(screen, 7)

  // Scenario 2: the invigilator (Hình 8–15).
  const portal = await staffPage(browser, 'giamthi', '123456', 8)
  await mark(portal.getByRole('link', { name: A2 }))
  await shot(portal, 9, top(400))
  await unmark(portal)
  await portal.getByRole('link', { name: A2 }).click()
  const examUrl = portal.url()
  await mark(portal.getByRole('link', { name: /Reading & Writing/ }))
  await shot(portal, 10)
  await unmark(portal)
  await portal.getByRole('link', { name: /Reading & Writing/ }).first().click()
  const row = portal.getByRole('row', { name: new RegExp(fullName) })
  await expect(row.getByText('Online')).toBeVisible({ timeout: 20_000 })
  await row.getByRole('checkbox', { name: `Select ${fullName}` }).check()
  const actions = portal.getByRole('toolbar', { name: 'Actions for the selected candidates' })
  await mark(actions.getByRole('button', { name: 'Pause' }))
  await shot(portal, 11)
  await unmark(portal)
  await actions.getByRole('button', { name: 'Pause' }).click()
  await portal.getByRole('button', { name: 'Submit event' }).click()
  await expect(screen.getByRole('alertdialog', { name: 'Test paused' })).toBeVisible({ timeout: 5_000 })
  await shot(screen, 12)
  await actions.getByRole('button', { name: 'Resume' }).click()
  await portal.getByRole('dialog').getByRole('button', { name: 'Resume' }).click()
  await expect(screen.getByRole('alertdialog', { name: 'Test paused' })).toBeHidden({ timeout: 5_000 })
  await expect(portal.getByText(/Resumed: done for 1 candidate/)).toBeVisible()
  await actions.getByRole('button', { name: 'Edit end time' }).click()
  const dialog = portal.getByRole('dialog')
  await dialog.getByRole('radio', { name: 'End now' }).check()
  await mark(dialog.getByRole('radio', { name: 'End now' }))
  await mark(dialog.getByRole('button', { name: 'End now' }))
  await shot(portal, 13)
  await unmark(portal)
  await dialog.getByRole('button', { name: 'End now' }).click()
  await dialog.getByRole('button', { name: 'Click again to end now' }).click()
  await expect(screen.getByText('The test has now finished. Your answers have been saved.')).toBeVisible({ timeout: 10_000 })
  await card(screen, 14, '.signin-card', 420)

  // Hình 15: the first click on End the whole test (the second would end it; the page is reloaded instead).
  await portal.goto(examUrl)
  await portal.getByRole('button', { name: 'End the whole test' }).click()
  const confirmEnd = portal.getByRole('button', { name: /^Click again: the test ends now/ })
  await mark(confirmEnd)
  await mark(portal.getByRole('button', { name: 'Use test end time' }))
  await portal.getByRole('heading', { name: 'End the whole test' }).evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 330))
  await shot(portal, 15)
  await portal.reload()

  // Scenario 3: the examiner (Hình 16–17).
  const marking = await staffPage(browser, 'giamkhao', '123456')
  const markLink = marking.getByRole('row', { name: new RegExp(A2) }).getByRole('link', { name: 'Mark Writing' }).first()
  await expect(async () => {
    await marking.reload()
    await expect(markLink).toBeVisible({ timeout: 2_000 })
  }).toPass({ timeout: 30_000 })
  await mark(markLink)
  await shot(marking, 16, top(400))
  await unmark(marking)
  await markLink.click()
  for (const number of [31, 32]) {
    const writing = marking.locator('section', { has: marking.getByRole('heading', { name: new RegExp(`Question ${number} ·`) }) })
    await writing.getByLabel(/Mark \(0–/).fill('10')
    if (number === 31) {
      await mark(writing.getByRole('button', { name: 'Save mark' }))
      await writing.getByLabel(/Mark \(0–/).evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 560))
      await shot(marking, 17)
      await unmark(marking)
    }
    await writing.getByRole('button', { name: 'Save mark' }).click()
    await expect(writing.getByText(/Saved/)).toBeVisible()
  }

  // Scenario 4: the administrator (Hình 18–19).
  const admin = await staffPage(browser, 'hoanglong', '123456')
  await admin.goto(examUrl)
  await admin.getByRole('link', { name: 'Results' }).click()
  await expect(admin.getByText('Final').first()).toBeVisible({ timeout: 20_000 })
  await mark(admin.getByRole('button', { name: 'Download for Excel (.csv)' }))
  await shot(admin, 18, top(440))
  await admin.goto(examUrl)
  await admin.getByRole('button', { name: 'Closed', exact: true }).click()
  await expect(admin.getByRole('button', { name: 'Click again: set Closed' })).toBeVisible()
  await shot(admin, 19)
  await admin.reload()

  // Scenario 5: the manager and the second administrator (Hình 20–23).
  const papers = await staffPage(browser, 'quantri', '123456')
  await papers.getByRole('link', { name: 'Papers' }).click()
  await expect(papers.getByRole('button', { name: 'New blank paper' })).toBeVisible()
  await papers.waitForTimeout(800)
  await mark(papers.getByLabel('Level'))
  await mark(papers.getByRole('button', { name: 'New blank paper' }))
  await shot(papers, 20)
  await unmark(papers)
  await papers.getByRole('button', { name: 'Import from PDF' }).click()
  const pdf = papers.getByRole('dialog')
  await pdf.getByLabel('Level').selectOption({ label: 'B1 Preliminary for Schools' })
  await pdf.getByLabel('Paper').selectOption({ label: 'Listening' })
  await shot(papers, 21)
  await pdf.getByRole('button', { name: 'Close' }).click()
  await papers.getByRole('button', { name: 'New blank paper' }).click()
  await papers.getByLabel('Title').fill('My first paper')
  await mark(papers.getByRole('button', { name: 'Create draft' }))
  await shot(papers, 22)
  await papers.getByRole('button', { name: 'Create draft' }).click()
  await expect(papers.getByRole('heading', { name: 'My first paper' })).toBeVisible()
  await papers.getByRole('link', { name: 'Papers' }).first().click()
  const paperRow = papers.getByRole('row', { name: /My first paper/ })
  await paperRow.getByRole('button', { name: 'Request deletion' }).click()
  await paperRow.getByRole('button', { name: 'Ask an administrator to delete' }).click()
  await expect(papers.getByText('Sent for approval:')).toBeVisible()
  const approver = await staffPage(browser, 'admin2', '123456')
  await approver.getByRole('link', { name: 'Approvals' }).click()
  const requestRow = approver.getByRole('row', { name: /My first paper/ })
  await mark(requestRow.getByRole('button', { name: 'Approve' }))
  await shot(approver, 23, top(400))

  // Scenario 6: the B1 candidate's dashboard (Hình 24).
  const b1Screen = await (await browser.newContext(VIEW)).newPage()
  await b1Screen.goto('/')
  await b1Screen.getByLabel('Username').fill(b1.slip.username)
  await b1Screen.getByLabel('Password').fill(b1.slip.password)
  await b1Screen.getByRole('button', { name: 'Login' }).click()
  await b1Screen.getByRole('button', { name: 'Next' }).click()
  await b1Screen.getByLabel('PIN code').fill('4821')
  await b1Screen.getByRole('button', { name: 'Unlock and Select' }).click()
  await b1Screen.getByRole('button', { name: 'Next' }).click()
  await expect(b1Screen.getByRole('button', { name: 'Open Reading' })).toBeVisible()
  await card(b1Screen, 24, '.signin-card', 470)

  await browser.close()
  console.log('done', OUT)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
