'use client'

import { useQuery } from '@tanstack/react-query'
import siteSettingApis from '@/apis/site-setting.api'
import SHOP_INFO from '@/constants/info'

export function useShopInfo() {
  const { data } = useQuery({
    queryKey: ['public-site-settings'],
    queryFn: () => siteSettingApis.get(),
    staleTime: 30 * 1000,
  })

  const s = data?.payload
  return {
    FACEBOOK_URL: s ? s.facebookUrl : SHOP_INFO.FACEBOOK_URL,
    TIKTOK_URL: s ? s.tiktokUrl : SHOP_INFO.TIKTOK_URL,
    YOUTUBE_URL: s ? s.youtubeUrl : SHOP_INFO.YOUTUBE_URL,
    HOTLINE: {
      NUMBER: s ? s.hotlineNumber : SHOP_INFO.HOTLINE.NUMBER,
      TEXT: s ? s.hotlineText : SHOP_INFO.HOTLINE.TEXT,
    },
    ZALO_NUMBER: s ? s.zaloNumber : SHOP_INFO.ZALO_NUMBER,
    ADDRESS: s ? s.address : SHOP_INFO.ADDRESS,
    EMAIL: s ? s.email : SHOP_INFO.EMAIL,
  }
}
