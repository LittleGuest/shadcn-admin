type NavTarget = {
  url?: unknown
  newWindow?: boolean
}

export function isExternalUrl(url?: unknown): boolean {
  if (typeof url !== 'string' || !url) return false
  return /^(?:https?:)?\/\//i.test(url)
}

export function opensInNewWindow(item: NavTarget): boolean {
  return isExternalUrl(item.url) || item.newWindow === true
}
