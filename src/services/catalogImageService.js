import { uploadFile } from '../api/axios'

/** Upload selected image data once; keep catalog JSON responses small and cacheable. */
export async function prepareCatalogImage(data, field, upload = uploadFile) {
  const image = data[field]
  if (typeof image !== 'string' || !image.startsWith('data:image/')) return data

  const blob = await (await fetch(image)).blob()
  const response = await upload('/site-settings/images', blob)
  const source = response.data?.data?.src
  if (typeof source !== 'string' || !source.startsWith('https://')) {
    throw new Error('Image upload did not return a valid URL')
  }
  const prepared = { ...data, [field]: source }
  delete prepared.imageBase64
  return prepared
}
