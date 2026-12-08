import { request, type FullConfig } from '@playwright/test'
import { admin, b1ExamName, examName } from './accounts'

/**
 * The demo exams start without candidates (a manager of candidates enters them), so before the tests an administrator
 * enters candidate 0001 at computer 1 in the A2 and the B1 demo exam, as in the staff portal, and the login slips give
 * their usernames and random passwords. Run again on the same stack, it reuses the candidates already there.
 */
export default async function globalSetup(config: FullConfig) {
  const api = await request.newContext({ baseURL: config.projects[0].use.baseURL })
  const ok = async (response: Awaited<ReturnType<typeof api.get>>, what: string) => {
    if (!response.ok()) throw new Error(`${what}: ${response.status()} ${await response.text()}`)
    return response.json()
  }
  await ok(await api.post('/api/staff/auth/login', { data: admin }), 'administrator sign-in')
  const exams: { id: number; name: string }[] = await ok(await api.get('/api/staff/exams'), 'exams')

  const entered: Record<string, { username: string; password: string }> = {}
  for (const [key, name] of [['a2', examName], ['b1', b1ExamName]]) {
    const exam = exams.find((e) => e.name === name)
    if (!exam) throw new Error(`The demo exam "${name}" is missing: start the e2e stack (docker-compose.e2e.yml).`)
    const slips = async (): Promise<{ candidateNumber: string; username: string; password: string }[]> =>
      ok(await api.get(`/api/staff/exams/${exam.id}/login-slips`), 'login slips')
    let slip = (await slips()).find((s) => s.candidateNumber === '0001')
    if (!slip) {
      await ok(await api.post(`/api/admin/exams/${exam.id}/candidates`, {
        data: { candidates: [{ candidateNumber: '0001', firstName: 'Hoàng Long', lastName: 'Trần', seatNo: '1' }] },
      }), 'add candidate')
      slip = (await slips()).find((s) => s.candidateNumber === '0001')!
    }
    entered[key] = { username: slip.username, password: slip.password }
  }

  // Environment variables set here reach the test workers.
  process.env.E2E_CANDIDATES = JSON.stringify(entered)
  await api.dispose()
}
