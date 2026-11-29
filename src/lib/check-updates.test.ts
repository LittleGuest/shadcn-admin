import { afterEach, describe, expect, it, vi } from 'vitest'
import { getVersionTag, isLocalHost } from './check-updates'

describe('isLocalHost', () => {
  it('detects the local development hosts', () => {
    expect(isLocalHost('localhost')).toBe(true)
    expect(isLocalHost('127.0.0.1')).toBe(true)
    expect(isLocalHost('admin.example.com')).toBe(false)
  })
})

describe('getVersionTag', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('skips local hosts without sending a request', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    expect(await getVersionTag('/', 'localhost')).toBeNull()
    expect(await getVersionTag('/', '127.0.0.1')).toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('returns the etag header as the version tag', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(null, { headers: { etag: 'v2' } }))
    vi.stubGlobal('fetch', fetchMock)

    expect(await getVersionTag('/', 'admin.example.com')).toBe('v2')
    expect(fetchMock).toHaveBeenCalledWith(
      '/',
      expect.objectContaining({ method: 'HEAD', redirect: 'manual' })
    )
  })

  it('falls back to the last-modified header', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(null, {
          headers: { 'last-modified': 'Fri, 28 Nov 2026' },
        })
      )
    )

    expect(await getVersionTag('/', 'admin.example.com')).toBe(
      'Fri, 28 Nov 2026'
    )
  })

  it('returns null when the request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network')))

    expect(await getVersionTag('/', 'admin.example.com')).toBeNull()
  })
})
