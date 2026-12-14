import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from '../src/App'

const COMMERCIAL_FORBIDDEN = ['购买', '购物车', '下单', '¥', '￥', '加微信']

function renderAt(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <App />
    </MemoryRouter>,
  )
}

function assertNoCommercialCopy(container: HTMLElement) {
  const text = container.textContent ?? ''
  for (const keyword of COMMERCIAL_FORBIDDEN) {
    expect(text).not.toContain(keyword)
  }
}

describe('Variant 3 TeaCulture App Journey', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('Home renders all 6 Tea Categories, 5 Category Skeletons, and links to Liubao & Pu-erh', () => {
    const { container } = renderAt('/')

    expect(screen.getAllByText('黑茶').length).toBeGreaterThan(0)
    expect(screen.getAllByText('绿茶').length).toBeGreaterThan(0)
    expect(screen.getAllByText('白茶').length).toBeGreaterThan(0)
    expect(screen.getAllByText('黄茶').length).toBeGreaterThan(0)
    expect(screen.getAllByText('青茶（乌龙茶）').length).toBeGreaterThan(0)
    expect(screen.getAllByText('红茶').length).toBeGreaterThan(0)

    // Links to Liubao & Pu-erh monographs
    const links = Array.from(container.querySelectorAll('a'))
    const hrefs = links.map((a) => a.getAttribute('href'))
    expect(hrefs).toContain('/tea/liubao')
    expect(hrefs).toContain('/tea/puerh')
    expect(hrefs).toContain('/brew')

    // Five Category Skeletons present
    expect(screen.getAllByText('西湖龙井').length).toBeGreaterThan(0)
    expect(screen.getAllByText('福鼎白茶').length).toBeGreaterThan(0)
    expect(screen.getAllByText('君山银针').length).toBeGreaterThan(0)
    expect(screen.getAllByText('武夷大红袍').length).toBeGreaterThan(0)
    expect(screen.getAllByText('正山小种').length).toBeGreaterThan(0)

    assertNoCommercialCopy(container)
  })

  it('Liubao monograph renders Origin History (茶船古道) and links to /brew/liubao', () => {
    const { container } = renderAt('/tea/liubao')

    expect(screen.getByRole('heading', { level: 1, name: '梧州六堡茶' })).toBeInTheDocument()
    expect(container.textContent).toContain('茶船古道')
    expect(container.textContent).toContain('深度茶品志')

    const brewLinks = Array.from(container.querySelectorAll('a')).filter((a) =>
      a.getAttribute('href')?.startsWith('/brew/liubao'),
    )
    expect(brewLinks.length).toBeGreaterThan(0)

    assertNoCommercialCopy(container)
  })

  it('Pu-erh monograph renders Origin History (茶马古道), Raw vs Ripe comparison, and links to /brew/puerh', () => {
    const { container } = renderAt('/tea/puerh')

    expect(screen.getByRole('heading', { level: 1, name: '云南普洱茶' })).toBeInTheDocument()
    expect(container.textContent).toContain('茶马古道')
    expect(container.textContent).toContain('普洱生茶（生普）')
    expect(container.textContent).toContain('普洱熟茶（熟普）')

    const brewLinks = Array.from(container.querySelectorAll('a')).filter((a) =>
      a.getAttribute('href')?.startsWith('/brew/puerh'),
    )
    expect(brewLinks.length).toBeGreaterThan(0)

    assertNoCommercialCopy(container)
  })

  it('Brewing Cockpit switches methods & vessels, updates leaf grams, and runs countdown to infusion_complete', () => {
    vi.useFakeTimers()
    const { container } = renderAt('/brew/liubao')

    // Default Gongfu + 120ml Gaiwan => 5.5 * 1.2 = 6.6 -> rounded to nearest 0.5 = 6.5g
    expect(screen.getByTestId('leaf-grams')).toHaveTextContent('6.5g')
    expect(screen.getByTestId('water-temp')).toHaveTextContent('100℃')
    expect(screen.getByTestId('timer-display')).toHaveTextContent('00:08')

    // Switch vessel to 紫砂壶（紫泥/朱泥） 150ml => 5.5 * 1.5 = 8.25 -> 8.5g
    fireEvent.click(screen.getByRole('button', { name: /紫砂壶/ }))
    expect(screen.getByTestId('leaf-grams')).toHaveTextContent('8.5g')

    // Switch method to 闷泡法 (default 500ml flask, ratio 1.2 => 6g, rinse 10s)
    fireEvent.click(screen.getByRole('button', { name: '闷泡法' }))
    expect(screen.getByTestId('leaf-grams')).toHaveTextContent('6g')
    expect(screen.getByTestId('timer-display')).toHaveTextContent('00:10')

    // Switch vessel to 焖茶壶（800ml） => 1.2 * 8 = 9.6 -> 9.5g
    fireEvent.click(screen.getByRole('button', { name: /焖茶壶/ }))
    expect(screen.getByTestId('leaf-grams')).toHaveTextContent('9.5g')

    // Switch back to 功夫泡 and test real 1-second countdown
    fireEvent.click(screen.getByRole('button', { name: '功夫泡' }))
    expect(screen.getByTestId('timer-display')).toHaveTextContent('00:08')

    fireEvent.click(screen.getByRole('button', { name: '开始计时' }))
    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(screen.getByTestId('timer-display')).toHaveTextContent('00:05')

    // Finish remaining 5 seconds -> infusion_complete
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(screen.getByTestId('timer-display')).toHaveTextContent('00:00')
    expect(screen.getByRole('status')).toHaveTextContent('出汤提示')

    // Click "进入下一泡并计时" -> moves from rinse to 第 1 泡 (8s)
    fireEvent.click(screen.getByRole('button', { name: '进入下一泡并计时' }))
    expect(screen.getByTestId('timer-display')).toHaveTextContent('00:08')
    expect(screen.getByRole('status')).toHaveTextContent('正在浸润萃取中')

    assertNoCommercialCopy(container)
  })
})
