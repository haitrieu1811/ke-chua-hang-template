import { NextResponse } from 'next/server'

const BROWSER_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

const MAX_CHUNK_LENGTH = 1500

function splitIntoChunks(text: string, maxLength = MAX_CHUNK_LENGTH): string[] {
  if (text.length <= maxLength) return [text]

  const chunks: string[] = []
  // Ưu tiên tách theo thẻ đóng block HTML hoặc xuống dòng để không vỡ cấu trúc
  const parts = text.split(/(?<=<\/(?:p|h[1-6]|li|div|blockquote|ul|ol)>|\n)/i)
  let current = ''

  for (const part of parts) {
    if ((current + part).length <= maxLength) {
      current += part
    } else {
      if (current) chunks.push(current)
      if (part.length <= maxLength) {
        current = part
      } else {
        // Đoạn đơn lẻ quá dài -> cắt cứng theo maxLength
        for (let i = 0; i < part.length; i += maxLength) {
          chunks.push(part.slice(i, i + maxLength))
        }
        current = ''
      }
    }
  }
  if (current) chunks.push(current)
  return chunks
}

async function translateWithGooglePost(
  text: string,
  targetLang: 'en' | 'zh-CN',
  client: 'gtx' | 'dict-chrome-ex' = 'gtx',
): Promise<string> {
  const url = `https://translate.googleapis.com/translate_a/single?client=${client}&sl=vi&tl=${targetLang}&dt=t`
  const body = new URLSearchParams({ q: text })

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
      'User-Agent': BROWSER_USER_AGENT,
      Accept: 'application/json',
    },
    body: body.toString(),
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
  })

  if (!res.ok) {
    throw new Error(`Google (${client}) failed with status ${res.status}`)
  }

  const data = (await res.json()) as unknown[]
  const segments = Array.isArray(data?.[0]) ? (data[0] as unknown[][]) : []
  const translated = segments
    .map((seg) => (typeof seg?.[0] === 'string' ? seg[0] : ''))
    .join('')
    .trim()

  if (!translated) {
    throw new Error(`Google (${client}) returned empty translation`)
  }
  return translated
}

async function translateWithMyMemory(
  text: string,
  targetLang: 'en' | 'zh-CN',
): Promise<string> {
  const chunks = splitIntoChunks(text, 450)
  const results: string[] = []

  for (const chunk of chunks) {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(chunk)}&langpair=vi|${targetLang}`
    const res = await fetch(url, {
      headers: { 'User-Agent': BROWSER_USER_AGENT },
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
    })

    if (!res.ok) {
      throw new Error(`MyMemory failed with status ${res.status}`)
    }

    const data = (await res.json()) as {
      responseStatus?: number
      responseData?: { translatedText?: string }
    }

    if (data.responseStatus !== 200 || !data.responseData?.translatedText) {
      throw new Error(`MyMemory invalid response: ${data.responseStatus}`)
    }
    results.push(data.responseData.translatedText)
  }

  return results.join(' ').trim()
}

async function translateChunk(
  chunk: string,
  targetLang: 'en' | 'zh-CN',
): Promise<string> {
  const providers: Array<() => Promise<string>> = [
    () => translateWithGooglePost(chunk, targetLang, 'gtx'),
    () => translateWithGooglePost(chunk, targetLang, 'dict-chrome-ex'),
    () => translateWithMyMemory(chunk, targetLang),
  ]

  let lastError: unknown = null
  for (const run of providers) {
    try {
      return await run()
    } catch (err) {
      lastError = err
    }
  }

  throw lastError ?? new Error('All translation providers failed')
}

async function translateText(
  text: string,
  targetLang: 'en' | 'zh-CN',
): Promise<string> {
  const trimmed = text.trim()
  if (!trimmed) return ''

  const chunks = splitIntoChunks(trimmed)
  const translatedChunks: string[] = []
  for (const chunk of chunks) {
    translatedChunks.push(await translateChunk(chunk, targetLang))
  }
  return translatedChunks.join('').trim()
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string
      description?: string
    }

    const name = body.name?.trim() ?? ''
    const description = body.description?.trim() ?? ''

    if (!name && !description) {
      return NextResponse.json(
        { message: 'Vui lòng nhập nội dung tiếng Việt cần dịch' },
        { status: 400 },
      )
    }

    // Dịch từng cặp ngôn ngữ để tránh bị rate-limit khi gửi quá nhiều request cùng lúc
    const [enName, enDesc] = await Promise.all([
      translateText(name, 'en'),
      translateText(description, 'en'),
    ])
    const [zhName, zhDesc] = await Promise.all([
      translateText(name, 'zh-CN'),
      translateText(description, 'zh-CN'),
    ])

    return NextResponse.json({
      en: { name: enName, description: enDesc },
      zh: { name: zhName, description: zhDesc },
    })
  } catch (error) {
    console.error('[API /api/translate] Lỗi dịch tự động:', error)
    return NextResponse.json(
      { message: 'Không thể tự động dịch lúc này, vui lòng thử lại.' },
      { status: 500 },
    )
  }
}
