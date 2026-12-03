import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useCustomFetch } from '../../app/composables/useCustomFetch'
import { useFiltersStore } from '../../app/stores/filters'

vi.mock('../../app/composables/useCustomFetch', () => ({
  useCustomFetch: vi.fn()
}))

describe('useFiltersStore.fetchLocations', () => {
  const cachedLocations: { id: number; name: string; image_path: string }[] = []
  const refreshedLocations = [
    { id: 2, name: 'Living Room', image_path: 'living.jpg' }
  ]
  const localStorageMock = {
    getItem: vi.fn(),
    setItem: vi.fn()
  }

  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    localStorageMock.getItem.mockReturnValue(JSON.stringify({
      data: cachedLocations,
      timestamp: Date.now()
    }))
    vi.stubGlobal('localStorage', localStorageMock)
    vi.mocked(useCustomFetch).mockImplementation(async <T>() => ({
      data: refreshedLocations
    } as T))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('does not let an empty cache suppress the locations API request', async () => {
    const filtersStore = useFiltersStore()

    await filtersStore.fetchLocations()

    expect(useCustomFetch).toHaveBeenCalledTimes(1)
    expect(useCustomFetch).toHaveBeenCalledWith('api/locations/')
    expect(filtersStore.locations).toEqual([
      { ...refreshedLocations[0], slug: 'living-room' }
    ])
  })

  it('bypasses populated state and cache when explicitly refreshed', async () => {
    const filtersStore = useFiltersStore()
    localStorageMock.getItem.mockReturnValue(JSON.stringify({
      data: [{ id: 1, name: 'Old Room', image_path: 'old.jpg' }],
      timestamp: Date.now()
    }))

    await filtersStore.fetchLocations({ force: true })

    expect(useCustomFetch).toHaveBeenCalledTimes(1)
    expect(filtersStore.locations).toEqual([
      { ...refreshedLocations[0], slug: 'living-room' }
    ])
  })
})
