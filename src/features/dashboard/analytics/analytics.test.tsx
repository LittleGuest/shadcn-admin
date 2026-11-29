import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { AnalysisChartsTabs } from './components/analysis-charts-tabs'
import { AnalysisOverview } from './components/analysis-overview'

describe('AnalysisOverview', () => {
  it('renders every overview card with its totals', async () => {
    const screen = await render(<AnalysisOverview />)

    await expect
      .element(screen.getByText('Users', { exact: true }))
      .toBeInTheDocument()
    await expect.element(screen.getByText('Total Users')).toBeInTheDocument()
    await expect
      .element(screen.getByText('Visits', { exact: true }))
      .toBeInTheDocument()
    await expect
      .element(screen.getByText('Downloads', { exact: true }))
      .toBeInTheDocument()
    await expect
      .element(screen.getByText('Usage', { exact: true }))
      .toBeInTheDocument()
    await expect.element(screen.getByText('Total Usage')).toBeInTheDocument()
  })
})

describe('AnalysisChartsTabs', () => {
  it('switches the visible chart panel when a tab is selected', async () => {
    const screen = await render(
      <AnalysisChartsTabs
        tabs={[
          { label: 'Trends', value: 'trends', content: <div>trend chart</div> },
          { label: 'Visits', value: 'visits', content: <div>visit chart</div> },
        ]}
      />
    )

    await expect.element(screen.getByText('trend chart')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('tab', { name: 'Visits' }))

    await vi.waitFor(() =>
      expect(screen.container.textContent).toContain('visit chart')
    )
  })
})
