import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from '../src/App'
import { teaCategories } from '../src/domain/teaRepository'

const FORBIDDEN_COMMERCIAL_TERMS = ['购买', '购物车', '下单', '¥', '￥', '加微信']

function renderRoute(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <App />
    </MemoryRouter>,
  )
}

describe('TeaCulture Variant 2 — App User Journeys', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('Home renders all 6 Tea Categories and links to Liubao & Pu-erh monographs', () => {
    const { container } = renderRoute('/')

    // All 6 traditional Chinese tea categories appear
    for (const cat of teaCategories) {
      expect(screen.getAllByText(cat.name).length).toBeGreaterThan(0)
    }

    // Links to Liubao and Pu-erh detail pages exist
    const liubaoLinks = container.querySelectorAll('a[href="/tea/liubao"]')
    const puerhLinks = container.querySelectorAll('a[href="/tea/puerh"]')
    expect(liubaoLinks.length).toBeGreaterThan(0)
    expect(puerhLinks.length).toBeGreaterThan(0)

    // Links to skeleton teas also exist
    expect(container.querySelector('a[href="/tea/longjing"]')).not.toBeNull()
    expect(container.querySelector('a[href="/tea/fuding-white"]')).not.toBeNull()
  })

  it('Liubao monograph renders Origin History (茶船古道) and links to /brew/liubao', () => {
    const { container } = renderRoute('/tea/liubao')

    expect(
      screen.getByRole('heading', { level: 1, name: '梧州六堡茶' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/茶船古道：/)).toBeInTheDocument()
    expect(screen.getAllByText(/清嘉庆年间/).length).toBeGreaterThan(0)

    const brewLinks = container.querySelectorAll('a[href^="/brew/liubao"]')
    expect(brewLinks.length).toBeGreaterThan(0)
  })

  it('Pu-erh monograph renders Origin History (茶马古道), Raw vs Ripe comparison, and links to /brew/puerh', () => {
    const { container } = renderRoute('/tea/puerh')

    expect(
      screen.getByRole('heading', { level: 1, name: '云南普洱茶' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/茶马古道：/)).toBeInTheDocument()
    expect(screen.getByText('普洱生茶（生普）')).toBeInTheDocument()
    expect(screen.getByText('普洱熟茶（熟普）')).toBeInTheDocument()

    const brewLinks = container.querySelectorAll('a[href^="/brew/puerh"]')
    expect(brewLinks.length).toBeGreaterThan(0)
  })

  it('Brewing timer switches methods & vessels, updates leaf weight, and transitions countdown state', () => {
    vi.useFakeTimers()
    renderRoute('/brew/liubao')

    // Default Liubao Gongfu: 120ml Gaiwan at 5.5g/100ml => 6.5g
    expect(screen.getByTestId('leaf-grams')).toHaveTextContent('6.5g')
    expect(screen.getByTestId('timer-clock')).toHaveTextContent('00:08')
    expect(screen.getByTestId('timer-status')).toHaveTextContent('准备就绪')

    // Switch vessel to 150ml Zisha teapot => 8.5g
    fireEvent.click(screen.getByRole('button', { name: /紫砂壶/ }))
    expect(screen.getByTestId('leaf-grams')).toHaveTextContent('8.5g')

    // Switch method to Thermal Steeping (闷泡法) => default 500ml flask at 1.2g/100ml => 6g
    fireEvent.click(screen.getByRole('button', { name: '闷泡法' }))
    expect(screen.getByTestId('leaf-grams')).toHaveTextContent('6g')
    expect(screen.getByTestId('timer-clock')).toHaveTextContent('00:10')

    // Switch back to Gongfu (功夫泡) and run countdown through completion
    fireEvent.click(screen.getByRole('button', { name: '功夫泡' }))
    expect(screen.getByTestId('timer-clock')).toHaveTextContent('00:08')

    fireEvent.click(screen.getByRole('button', { name: '开始计时' }))
    expect(screen.getByTestId('timer-status')).toHaveTextContent('静候出汤')

    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(screen.getByTestId('timer-clock')).toHaveTextContent('00:05')

    // Complete remaining 5 seconds
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(screen.getByTestId('timer-clock')).toHaveTextContent('00:00')
    expect(screen.getByTestId('timer-status')).toHaveTextContent('出汤完成')
    expect(screen.getByText(/出汤完成 · 请及时滤出茶汤/)).toBeInTheDocument()
  })

  it('Rendered pages contain zero commercial keywords across all core routes', () => {
    const routes = ['/', '/tea/liubao', '/tea/puerh', '/tea/longjing', '/brew/liubao']

    for (const route of routes) {
      const { container, unmount } = renderRoute(route)
      const text = container.textContent ?? ''
      for (const forbidden of FORBIDDEN_COMMERCIAL_TERMS) {
        expect(text).not.toContain(forbidden)
      }
      unmount()
    }
  })
})
