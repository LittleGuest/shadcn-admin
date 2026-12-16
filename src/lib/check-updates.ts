export function isLocalHost(hostname: string) {
  return hostname === 'localhost' || hostname === '127.0.0.1'
}

export async function getVersionTag(
  url: string,
  hostname: string = window.location.hostname
): Promise<string | null> {
  if (isLocalHost(hostname)) return null

  try {
    const response = await fetch(url, {
      cache: 'no-cache',
      method: 'HEAD',
      redirect: 'manual',
    })

    return response.headers.get('etag') || response.headers.get('last-modified')
  } catch {
    return null
  }
}
