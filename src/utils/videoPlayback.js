// An MP4 container can still contain HEVC or another unsupported phone codec.
// Request a bounded H.264 baseline/AAC rendition, without changing the stored asset.
export function getVideoSources(source) {
  if (!source) return []
  try {
    const url = new URL(source)
    const match = url.pathname.match(/^\/([^/]+)\/video\/upload\/(.+)$/)
    if (
      url.protocol !== 'https:' ||
      url.hostname !== 'res.cloudinary.com' ||
      !match ||
      match[2].startsWith('s--')
    )
      return [source]
    const asset = match[2].replace(/\.[^/.]+$/, '') + '.mp4'
    url.pathname = `/${match[1]}/video/upload/c_limit,w_1280,h_720/fps_30/f_mp4,vc_h264:baseline:3.1,ac_aac/${asset}`
    return [...new Set([url.href, source])]
  } catch {
    return [source]
  }
}

export function shouldCacheCloudinaryImage({ request, url }) {
  return (
    url.hostname === 'res.cloudinary.com' &&
    request.destination === 'image' &&
    !request.headers.has('range')
  )
}
