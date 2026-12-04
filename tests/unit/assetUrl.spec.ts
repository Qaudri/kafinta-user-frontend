import { describe, expect, it } from 'vitest'
import { resolveBackendAssetUrl } from '../../app/utils/assetUrl'

describe('resolveBackendAssetUrl', () => {
  it('resolves backend storage paths against the backend URL', () => {
    expect(resolveBackendAssetUrl('/storage/locations/living.jpg', 'https://backend.example.com/'))
      .toBe('https://backend.example.com/storage/locations/living.jpg')
  })

  it('leaves frontend-local paths and absolute URLs unchanged', () => {
    expect(resolveBackendAssetUrl('/images/room.svg', 'https://backend.example.com'))
      .toBe('/images/room.svg')
    expect(resolveBackendAssetUrl('https://cdn.example.com/image.jpg', 'https://backend.example.com'))
      .toBe('https://cdn.example.com/image.jpg')
  })
})
