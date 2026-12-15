import ENV_CONFIG from '@/config'
import SHOP_INFO from '@/constants/info'

export type ShopInfoData = {
  FACEBOOK_URL: string
  TIKTOK_URL: string
  YOUTUBE_URL: string
  HOTLINE: {
    NUMBER: string
    TEXT: string
  }
  ZALO_NUMBER: string
  ADDRESS: string
  EMAIL: string
}

export async function getServerShopInfo(): Promise<ShopInfoData> {
  try {
    const res = await fetch(`${ENV_CONFIG.NEXT_PUBLIC_API_URL}/site-settings`, {
      next: { revalidate: 30 },
    })
    if (!res.ok) throw new Error('Failed to fetch site settings')
    const s = (await res.json()) as {
      facebookUrl?: string
      tiktokUrl?: string
      youtubeUrl?: string
      hotlineNumber?: string
      hotlineText?: string
      zaloNumber?: string
      address?: string
      email?: string
    }
    return {
      FACEBOOK_URL: s.facebookUrl ?? SHOP_INFO.FACEBOOK_URL,
      TIKTOK_URL: s.tiktokUrl ?? SHOP_INFO.TIKTOK_URL,
      YOUTUBE_URL: s.youtubeUrl ?? SHOP_INFO.YOUTUBE_URL,
      HOTLINE: {
        NUMBER: s.hotlineNumber ?? SHOP_INFO.HOTLINE.NUMBER,
        TEXT: s.hotlineText ?? SHOP_INFO.HOTLINE.TEXT,
      },
      ZALO_NUMBER: s.zaloNumber ?? SHOP_INFO.ZALO_NUMBER,
      ADDRESS: s.address ?? SHOP_INFO.ADDRESS,
      EMAIL: s.email ?? SHOP_INFO.EMAIL,
    }
  } catch {
    return {
      FACEBOOK_URL: SHOP_INFO.FACEBOOK_URL,
      TIKTOK_URL: SHOP_INFO.TIKTOK_URL,
      YOUTUBE_URL: SHOP_INFO.YOUTUBE_URL,
      HOTLINE: {
        NUMBER: SHOP_INFO.HOTLINE.NUMBER,
        TEXT: SHOP_INFO.HOTLINE.TEXT,
      },
      ZALO_NUMBER: SHOP_INFO.ZALO_NUMBER,
      ADDRESS: SHOP_INFO.ADDRESS,
      EMAIL: SHOP_INFO.EMAIL,
    }
  }
}
