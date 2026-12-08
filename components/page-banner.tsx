'use client'

import Image from 'next/image'
import { useQuery } from '@tanstack/react-query'
import bannerApis from '@/apis/banner.api'

type PageBannerProps = {
  pageKey: string
  alt: string
}

export default function PageBanner({ pageKey, alt }: PageBannerProps) {
  const { data } = useQuery({
    queryKey: ['page-banner', pageKey],
    queryFn: async () => {
      try {
        const res = await bannerApis.list({
          type: 'PAGE',
          pageKey,
          isActive: true,
        })
        return res.payload.data[0] ?? null
      } catch {
        return null
      }
    },
    staleTime: 60 * 1000,
    retry: false,
  })

  if (!data?.imageUrl) return null

  return (
    <section className="relative w-full aspect-3/2 overflow-hidden bg-white">
      <Image
        src={data.imageUrl}
        alt={data.title || alt}
        fill
        priority
        sizes="100vw"
        className="object-contain object-center"
      />
    </section>
  )
}
