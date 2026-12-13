/**
 * Tự động chuyển đổi ảnh Banner Hero (Light Mode) sang phiên bản Dark Mode
 * bằng HTML5 Canvas:
 * - Vùng nền trắng / xám sáng ít bão hòa -> chuyển sang nền tối sâu (#0f172a - #18181b)
 * - Chữ tối trên nền trắng -> tự động nâng sáng để dễ đọc trên nền tối
 * - Giữ nguyên màu sắc sản phẩm, giá kệ và logo thương hiệu (không làm đảo màu)
 */

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  let h = 0
  let s = 0

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0)
        break
      case gn:
        h = (bn - rn) / d + 2
        break
      default:
        h = (rn - gn) / d + 4
        break
    }
    h /= 6
  }
  return [h, s, l]
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) {
    const v = Math.round(l * 255)
    return [v, v, v]
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t
    if (tt < 0) tt += 1
    if (tt > 1) tt -= 1
    if (tt < 1 / 6) return p + (q - p) * 6 * tt
    if (tt < 1 / 2) return q
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6
    return p
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  return [
    Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    Math.round(hue2rgb(p, q, h) * 255),
    Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  ]
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Không thể tải ảnh nguồn để chuyển sang Dark Mode'))
    img.src = src
  })
}

export async function generateDarkModeBannerFile(source: File | string): Promise<File> {
  const objectUrl = source instanceof File ? URL.createObjectURL(source) : null
  try {
    const img = await loadImage(objectUrl ?? (source as string))
    const maxWidth = 1920
    const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1
    const width = Math.max(1, Math.round(img.naturalWidth * scale))
    const height = Math.max(1, Math.round(img.naturalHeight * scale))

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) {
      throw new Error('Trình duyệt không hỗ trợ Canvas 2D')
    }

    ctx.drawImage(img, 0, 0, width, height)
    const imageData = ctx.getImageData(0, 0, width, height)
    const data = imageData.data

    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3]
      if (a === 0) continue

      const [h, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2])

      // Mức độ trung tính (0 = màu bão hòa mạnh, 1 = trắng/xám/đen thuần)
      const neutrality = Math.max(0, Math.min(1, (0.28 - s) / 0.22))

      let nextH = h
      let nextS = s
      let nextL = l

      if (neutrality > 0) {
        // Đảo sáng thông minh cho nền trắng -> slate tối (#0f172a) và chữ đen -> trắng sáng
        const targetL = 0.08 + (1 - l) * 0.84
        nextL = l * (1 - neutrality) + targetL * neutrality

        // Thêm chút sắc xanh slate tinh tế cho vùng nền tối
        if (nextL < 0.25 && neutrality > 0.6) {
          nextH = 222 / 360
          nextS = Math.max(s, 0.22 * neutrality)
        }
      } else {
        // Giữ nguyên màu sản phẩm/logo, giảm nhẹ độ chói nếu quá sáng và tăng nhẹ độ rực
        nextS = Math.min(1, s * 1.06)
        nextL = l > 0.72 ? 0.72 - (l - 0.72) * 0.35 : l
      }

      const [nr, ng, nb] = hslToRgb(nextH, nextS, Math.max(0, Math.min(1, nextL)))
      data[i] = nr
      data[i + 1] = ng
      data[i + 2] = nb
    }

    ctx.putImageData(imageData, 0, 0)

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => {
          if (b) resolve(b)
          else reject(new Error('Không thể xuất ảnh Dark Mode'))
        },
        'image/webp',
        0.92,
      )
    })

    const baseName =
      source instanceof File ? source.name.replace(/\.[^.]+$/, '') : 'hero-banner'
    return new File([blob], `${baseName}-dark.webp`, { type: 'image/webp' })
  } finally {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl)
    }
  }
}
