export function resolveBackendAssetUrl(
  path: string | null | undefined,
  backendBaseUrl: string | null | undefined
): string {
  if (!path || !/^\/?storage\//.test(path) || !backendBaseUrl) {
    return path || ''
  }

  return `${backendBaseUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`
}
