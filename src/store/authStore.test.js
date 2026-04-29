import { describe, it, expect, beforeEach } from 'vitest'
import { useAuthStore } from './authStore'

beforeEach(() => {
  localStorage.clear()
  useAuthStore.setState({ user: null })
})

describe('authStore login', () => {
  it('returns true and sets user for valid admin credentials', () => {
    const result = useAuthStore.getState().login('admin@petnest.vn', 'admin123')
    expect(result).toBe(true)
    expect(useAuthStore.getState().user.role).toBe('admin')
  })

  it('returns false for wrong password', () => {
    const result = useAuthStore.getState().login('admin@petnest.vn', 'wrong')
    expect(result).toBe(false)
    expect(useAuthStore.getState().user).toBeNull()
  })

  it('returns true for valid customer credentials', () => {
    const result = useAuthStore.getState().login('user@petnest.vn', 'user123')
    expect(result).toBe(true)
    expect(useAuthStore.getState().user.role).toBe('customer')
  })
})

describe('authStore register', () => {
  it('registers new user and returns true', () => {
    const result = useAuthStore.getState().register('Test User', 'test@mail.com', 'pass123')
    expect(result).toBe(true)
  })

  it('returns false if email already exists in mock users', () => {
    const result = useAuthStore.getState().register('B', 'admin@petnest.vn', 'pass2')
    expect(result).toBe(false)
  })
})

describe('authStore isAdmin', () => {
  it('returns true when role is admin', () => {
    useAuthStore.getState().login('admin@petnest.vn', 'admin123')
    expect(useAuthStore.getState().isAdmin()).toBe(true)
  })

  it('returns false when not logged in', () => {
    expect(useAuthStore.getState().isAdmin()).toBe(false)
  })
})
