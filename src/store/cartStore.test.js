import { describe, it, expect, beforeEach } from 'vitest'
import { useCartStore } from './cartStore'
import { act } from '@testing-library/react'

beforeEach(() => {
  useCartStore.setState({ items: [] })
})

describe('cartStore', () => {
  it('adds item to cart', () => {
    act(() => useCartStore.getState().addItem({ id: 'p1', name: 'Test', price: 100000 }))
    expect(useCartStore.getState().items).toHaveLength(1)
    expect(useCartStore.getState().items[0].quantity).toBe(1)
  })

  it('increments quantity for existing item', () => {
    act(() => {
      useCartStore.getState().addItem({ id: 'p1', name: 'Test', price: 100000 })
      useCartStore.getState().addItem({ id: 'p1', name: 'Test', price: 100000 })
    })
    expect(useCartStore.getState().items).toHaveLength(1)
    expect(useCartStore.getState().items[0].quantity).toBe(2)
  })

  it('removes item from cart', () => {
    act(() => {
      useCartStore.getState().addItem({ id: 'p1', name: 'Test', price: 100000 })
      useCartStore.getState().removeItem('p1')
    })
    expect(useCartStore.getState().items).toHaveLength(0)
  })

  it('calculates total correctly', () => {
    act(() => {
      useCartStore.getState().addItem({ id: 'p1', name: 'A', price: 100000 })
      useCartStore.getState().addItem({ id: 'p2', name: 'B', price: 200000 })
    })
    expect(useCartStore.getState().total()).toBe(300000)
  })
})
