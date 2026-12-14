import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from '../src/App'

const FORBIDDEN_COMMERCIAL_PATTERN = /购买|购物车|下单|¥|￥|加微信/

function renderAppAt(initialPath: string) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <App />
    </MemoryRouter>,
  )
}

describe('TeaCulture Variant 1 end-to-end user journeys', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('Home renders all 6 Tea Categories, links to Liubao & Pu-erh, and has zero commercial copy', () => {
    const { container } = renderAppAt('/')

    for (const categoryName of [
      '绿茶',
      '白茶',
      '黄茶',
      '青茶（乌龙茶）',
      '红茶',
      '黑茶',
    ]) {
      expect(screen.getAllByText(categoryName).length).toBeGreaterThanOrEqual(1)
    }

    const liubaoLinks = container.querySelectorAll('a[href="/tea/liubao"]')
    const puerhLinks = container.querySelectorAll('a[href="/tea/puerh"]')
    expect(liubaoLinks.length).toBeGreaterThanOrEqual(1)
    expect(puerhLinks.length).toBeGreaterThanOrEqual(1)

    // Browsable Category Skeletons
    expect(screen.getAllByText('西湖龙井').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('武夷大红袍').length).toBeGreaterThanOrEqual(1)

    expect(container.textContent).not.toMatch(FORBIDDEN_COMMERCIAL_PATTERN)
  })

  it('Liubao monograph renders Origin History (茶船古道), Quick Specs, and links to /brew/liubao', () => {
    const { container } = renderAppAt('/tea/liubao')

    expect(screen.getByRole('heading', { name: '梧州六堡茶' })).toBeInTheDocument()
    expect(container.textContent).toContain('茶船古道')
    expect(screen.getByText('快速风土与审评参数表')).toBeInTheDocument()

    const brewLinks = container.querySelectorAll('a[href^="/brew/liubao"]')
    expect(brewLinks.length).toBeGreaterThanOrEqual(1)

    expect(container.textContent).not.toMatch(FORBIDDEN_COMMERCIAL_PATTERN)
  })

  it('Pu-erh monograph renders Origin History (茶马古道), Raw vs Ripe comparison, and links to /brew/puerh', () => {
    const { container } = renderAppAt('/tea/puerh')

    expect(screen.getByRole('heading', { name: '云南普洱茶' })).toBeInTheDocument()
    expect(container.textContent).toContain('茶马古道')
    expect(screen.getByText('普洱生茶（生普）')).toBeInTheDocument()
    expect(screen.getByText('普洱熟茶（熟普）')).toBeInTheDocument()

    const brewLinks = container.querySelectorAll('a[href^="/brew/puerh"]')
    expect(brewLinks.length).toBeGreaterThanOrEqual(1)

    expect(container.textContent).not.toMatch(FORBIDDEN_COMMERCIAL_PATTERN)
  })

  it('Brewing timer switches vessels & methods, recalculates leaf weight, and transitions countdown state', () => {
    vi.useFakeTimers()
    const { container } = renderAppAt('/brew/liubao')

    // Default Liubao Gongfu: 白瓷盖碗 120ml -> 6.5g, first step rinse 8s (00:08)
    expect(screen.getByTestId('live-leaf-grams')).toHaveTextContent('6.5g')
    expect(screen.getByTestId('timer-clock')).toHaveTextContent('00:08')
    expect(screen.getByTestId('timer-status')).toHaveTextContent('准备就绪')

    // Switch vessel to 紫砂壶（紫泥/朱泥）150ml -> 8.5g
    fireEvent.click(screen.getByRole('radio', { name: /紫砂壶/ }))
    expect(screen.getByTestId('live-leaf-grams')).toHaveTextContent('8.5g')

    // Start countdown and tick 3 seconds -> 00:05
    fireEvent.click(screen.getByRole('button', { name: '开始计时' }))
    expect(screen.getByTestId('timer-status')).toHaveTextContent('正在萃取计时')

    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(screen.getByTestId('timer-clock')).toHaveTextContent('00:05')

    // Tick remaining 5 seconds -> 00:00 & infusion_complete banner
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(screen.getByTestId('timer-clock')).toHaveTextContent('00:00')
    expect(screen.getByTestId('timer-status')).toHaveTextContent('出汤时间到')
    expect(screen.getByText(/请立即出汤/)).toBeInTheDocument()

    // Switch Brewing Method to 闷泡法 (500ml flask, 1.2g/100ml -> 6g, rinse 10s -> 00:10)
    fireEvent.click(screen.getByRole('tab', { name: '闷泡法' }))
    expect(screen.getByTestId('live-leaf-grams')).toHaveTextContent('6g')
    expect(screen.getByTestId('timer-clock')).toHaveTextContent('00:10')
    expect(screen.getByTestId('timer-status')).toHaveTextContent('准备就绪')

    expect(container.textContent).not.toMatch(FORBIDDEN_COMMERCIAL_PATTERN)
  })
})
