import assert from 'node:assert/strict'
import test from 'node:test'
import { getVideoSources, shouldCacheCloudinaryImage } from '../src/utils/videoPlayback.js'

test('existing Cloudinary uploads get H.264/AAC MP4 playback with an original fallback', () => {
  for (const extension of ['mp4', 'webm', 'ogv', 'mov']) {
    const original = `https://res.cloudinary.com/shop/video/upload/v123/folder/field.${extension}`
    const [compatible, fallback] = getVideoSources(original)
    assert.equal(
      compatible,
      'https://res.cloudinary.com/shop/video/upload/c_limit,w_1280,h_720/fps_30/f_mp4,vc_h264:baseline:3.1,ac_aac/v123/folder/field.mp4',
    )
    assert.equal(fallback, original)
  }
})

test('local, external, signed and invalid video URLs are preserved', () => {
  for (const source of [
    '/uploads/media/field.mp4',
    'https://example.com/video.webm',
    'https://res.cloudinary.com/shop/video/upload/s--signature--/v123/field.mp4',
    'not a URL',
  ]) {
    assert.deepEqual(getVideoSources(source), [source])
  }
  assert.deepEqual(getVideoSources(''), [])
})

test('video and range requests never enter the Cloudinary image cache', () => {
  const url = new URL('https://res.cloudinary.com/shop/video/upload/field.mp4')
  const request = { destination: 'video', headers: new Headers() }
  assert.equal(shouldCacheCloudinaryImage({ request, url }), false)
  request.destination = 'image'
  assert.equal(shouldCacheCloudinaryImage({ request, url }), true)
  request.headers.set('range', 'bytes=0-1')
  assert.equal(shouldCacheCloudinaryImage({ request, url }), false)
})
