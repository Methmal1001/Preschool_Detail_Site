/** Opens any kind of picture in the browser and turns it into a small WebP that every device can show. */
export const IMAGE_ACCEPT = 'image/*,.heic,.heif,.tif,.tiff,.avif,.svg,.bmp,.ico'
const MAX_MB = 40
const MAX_SIDE = 1000

async function openSvg(file) {
  const url = URL.createObjectURL(new Blob([file], { type: 'image/svg+xml' }))
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const ratio = (image.naturalHeight || 1) / (image.naturalWidth || 1)
    // Vector drawings have no fixed size, so draw them as large as we keep them.
    const scale = MAX_SIDE / Math.max(1, ratio)
    return { source: image, width: Math.round(scale), height: Math.round(scale * ratio) }
  } finally { URL.revokeObjectURL(url) }
}
async function openTiff(file) {
  const module = await import('utif2')
  const UTIF = module.default || module
  const data = await file.arrayBuffer()
  const pages = UTIF.decode(data)
  const page = pages.sort((a, b) => (b.t256?.[0] || 0) - (a.t256?.[0] || 0))[0]
  UTIF.decodeImage(data, page)
  const source = await createImageBitmap(new ImageData(new Uint8ClampedArray(UTIF.toRGBA8(page)), page.width, page.height))
  return { source, width: source.width, height: source.height }
}
async function openHeic(file) {
  const { heicTo } = await import('heic-to')
  const source = await heicTo({ blob: file, type: 'bitmap' })
  return { source, width: source.width, height: source.height }
}
async function openImage(file) {
  if (file.type === 'image/svg+xml' || /\.svg$/i.test(file.name)) return openSvg(file)
  try {
    const source = await createImageBitmap(file)
    return { source, width: source.width, height: source.height }
  } catch (error) {
    // Types the browser cannot open by itself. The converters are only downloaded when they are needed.
    const head = String.fromCharCode(...new Uint8Array(await file.slice(0, 12).arrayBuffer()))
    if (head.startsWith('II*\0') || head.startsWith('MM\0*')) return openTiff(file)
    if (head.slice(4, 8) === 'ftyp') return openHeic(file)
    throw error
  }
}

/** Returns a data URL, or throws an Error with a message for the person uploading. Re-encoding also removes location data. */
export async function readImage(file) {
  if (file.size > MAX_MB * 1024 * 1024) throw new Error(`${file.name} is larger than ${MAX_MB} MB.`)
  let picture
  try { picture = await openImage(file) } catch { throw new Error(`${file.name} could not be opened as a picture.`) }
  const scale = Math.min(1, MAX_SIDE / Math.max(picture.width, picture.height))
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(picture.width * scale)), height: Math.max(1, Math.round(picture.height * scale)) })
  const context = canvas.getContext('2d')
  context.drawImage(picture.source, 0, 0, canvas.width, canvas.height)
  const webp = canvas.toDataURL('image/webp', 0.75)
  if (webp.startsWith('data:image/webp')) return webp
  // Browsers that cannot write WebP get a JPG on a white background.
  context.globalCompositeOperation = 'destination-over'
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.8)
}
