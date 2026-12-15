import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../src/App'
import { clearPersistedBrewingRecord } from '../src/domain/brewingSessionStore'
import { resetBrewingAudioForTests } from '../src/utils/chime'

const FORBIDDEN_COMMERCIAL_PATTERN = /购买|购物车|下单|¥|￥|加微信/
const FORBIDDEN_INTERNAL_PATTERN = /骨架|占位/

function renderAt(initialPath: string) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <App />
    </MemoryRouter>,
  )
}

describe('TeaCulture App User Journeys & Brand Boundary', () => {
  beforeEach(() => {
    clearPersistedBrewingRecord()
    resetBrewingAudioForTests()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders all six Tea Categories, supports fermentation filtering, and links to monographs', () => {
    renderAt('/')

    for (const categoryName of [
      '黑茶',
      '绿茶',
      '白茶',
      '黄茶',
      '青茶（乌龙茶）',
      '红茶',
    ]) {
      expect(screen.getAllByText(categoryName).length).toBeGreaterThanOrEqual(1)
    }

    const lightFilterBtn = screen.getByRole('button', {
      name: '不发酵 · 轻发酵',
    })
    expect(lightFilterBtn).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(lightFilterBtn)
    expect(lightFilterBtn).toHaveAttribute('aria-pressed', 'true')

    const liubaoLinks = screen.getAllByRole('link', { name: /梧州六堡茶/ })
    expect(liubaoLinks.some((el) => el.getAttribute('href') === '/tea/liubao')).toBe(
      true,
    )

    const puerhLinks = screen.getAllByRole('link', { name: /云南普洱茶/ })
    expect(puerhLinks.some((el) => el.getAttribute('href') === '/tea/puerh')).toBe(
      true,
    )
  })

  it('displays Liubao monograph with Origin History and direct link to brewing timer', () => {
    renderAt('/tea/liubao')

    expect(
      screen.getByRole('heading', { level: 1, name: '梧州六堡茶' }),
    ).toBeInTheDocument()
    expect(screen.getAllByText(/茶船古道/).length).toBeGreaterThanOrEqual(1)

    const brewLinks = screen.getAllByRole('link', { name: /计时器/ })
    expect(
      brewLinks.some((el) => el.getAttribute('href')?.startsWith('/brew/liubao')),
    ).toBe(true)
  })

  it('displays Pu-erh monograph with Origin History, Raw vs Ripe comparison, and Pu-erh-specific suitableFor note', () => {
    renderAt('/tea/puerh')

    expect(
      screen.getByRole('heading', { level: 1, name: '云南普洱茶' }),
    ).toBeInTheDocument()
    expect(screen.getAllByText(/茶马古道/).length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('普洱生茶（生普）')).toBeInTheDocument()
    expect(screen.getByText('普洱熟茶（熟普）')).toBeInTheDocument()
    expect(screen.getByText(/生普与熟普饮用场景差异显著/)).toBeInTheDocument()
  })

  it('switches methods and vessels, recalculates leaf weight, and handles background time jumps accurately', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-15T10:00:00Z'))
    renderAt('/brew/liubao')

    expect(screen.getByTestId('metric-grams')).toHaveTextContent('6.5g')
    expect(screen.getByTestId('timer-clock')).toHaveTextContent('00:08')

    fireEvent.click(screen.getByRole('button', { name: /紫砂壶/ }))
    expect(screen.getByTestId('metric-grams')).toHaveTextContent('8.5g')

    fireEvent.click(screen.getByRole('button', { name: '闷泡法' }))
    expect(screen.getByTestId('metric-grams')).toHaveTextContent('6g')
    expect(screen.getByTestId('timer-clock')).toHaveTextContent('00:10')

    fireEvent.click(screen.getByRole('button', { name: '功夫泡' }))
    expect(screen.getByTestId('timer-clock')).toHaveTextContent('00:08')

    fireEvent.click(screen.getByRole('button', { name: '开始计时' }))
    expect(screen.getByRole('button', { name: '暂停' })).toBeInTheDocument()

    act(() => {
      vi.setSystemTime(new Date('2026-12-15T10:01:00Z'))
      document.dispatchEvent(new Event('visibilitychange'))
      vi.advanceTimersByTime(250)
    })
    expect(screen.getByTestId('timer-clock')).toHaveTextContent('00:00')
    expect(screen.getByText(/出汤完成/)).toBeInTheDocument()
  })

  it('preserves an active brewing session when navigating to monograph and returning', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-15T10:00:00Z'))
    renderAt('/brew/liubao')

    fireEvent.click(screen.getByRole('button', { name: /紫砂壶/ }))
    fireEvent.click(screen.getByRole('button', { name: '下一泡' }))
    expect(screen.getByTestId('metric-grams')).toHaveTextContent('8.5g')

    fireEvent.click(screen.getByRole('link', { name: /茶品志/ }))
    expect(
      screen.getByRole('heading', { level: 1, name: '梧州六堡茶' }),
    ).toBeInTheDocument()

    const timerLink = screen.getByRole('link', { name: /冲泡此茶 · 启动计时器/ })
    fireEvent.click(timerLink)
    expect(screen.getByTestId('metric-grams')).toHaveTextContent('8.5g')
    expect(screen.getByText('2 / 9')).toBeInTheDocument()
  })

  it('renders an explicit not-found view for invalid brewing tea slugs', () => {
    renderAt('/brew/unknown-tea')
    expect(
      screen.getByRole('heading', { level: 1, name: '未找到对应的冲泡茶品' }),
    ).toBeInTheDocument()
  })

  it('contains zero commercial or internal engineering keywords across all core routes', () => {
    for (const path of ['/', '/tea/liubao', '/tea/puerh', '/tea/longjing', '/brew/liubao']) {
      const { container, unmount } = renderAt(path)
      const text = container.textContent ?? ''
      expect(text).not.toMatch(FORBIDDEN_COMMERCIAL_PATTERN)
      expect(text).not.toMatch(FORBIDDEN_INTERNAL_PATTERN)
      unmount()
    }
  })
})
