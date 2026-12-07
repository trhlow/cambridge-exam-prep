import { render, screen } from '@testing-library/react'
import { VictoryLogo } from './VictoryLogo'
import { setSite } from './site'

describe('VictoryLogo (VE-24)', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('shows the logo the centre uploaded', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ centreName: 'Victory English Centre', logoUrl: '/api/site/logo?v=9', updatedAt: '2026-10-18T00:00:00Z' }), { status: 200 })))

    render(<VictoryLogo />)

    const logo = await screen.findByRole('img', { name: 'Victory English Centre' })
    expect(logo).toHaveAttribute('src', '/api/site/logo?v=9')
  })

  it("shows Victory's own logo until the centre uploads one", async () => {
    // site.ts keeps the centre for the whole page, so set it directly rather than through a new fetch.
    setSite({ centreName: 'Victory', logoUrl: null, updatedAt: '2026-10-18T00:00:00Z' })

    render(<VictoryLogo />)

    const logo = await screen.findByRole('img', { name: 'Victory English Centre' })
    expect(logo.getAttribute('src')).toContain('victory-logo')
  })

  it('shows a renamed centre by name, not with the Victory logo', async () => {
    // site.ts keeps the centre for the whole page, so set it directly rather than through a new fetch.
    setSite({ centreName: 'Sao Mai English', logoUrl: null, updatedAt: '2026-10-18T00:00:00Z' })

    render(<VictoryLogo />)

    expect(await screen.findByText('Sao Mai English')).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'Victory English Centre' })).not.toBeInTheDocument()
  })
})
