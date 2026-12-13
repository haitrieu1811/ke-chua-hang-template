import http from '@/lib/http'

export type BannerKind = 'HERO' | 'PAGE'

export type BannerItem = {
  id: number
  type: BannerKind
  pageKey: string | null
  title: string | null
  imageUrl: string
  darkImageUrl?: string | null
  isActive: boolean
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export type GetBannersResType = {
  data: BannerItem[]
  total: number
}

export type CreateBannerBodyType = {
  type?: BannerKind
  pageKey?: string | null
  title?: string | null
  imageUrl: string
  darkImageUrl?: string | null
  isActive?: boolean
  sortOrder?: number
}

export type UpdateBannerBodyType = Partial<CreateBannerBodyType>

const bannerApis = {
  list(params?: { type?: BannerKind; pageKey?: string; isActive?: boolean }) {
    const search = new URLSearchParams()
    if (params?.type) search.set('type', params.type)
    if (params?.pageKey) search.set('pageKey', params.pageKey)
    if (params?.isActive !== undefined) search.set('isActive', String(params.isActive))
    const query = search.toString()
    return http.get<GetBannersResType>(query ? `banners?${query}` : 'banners')
  },

  create(body: CreateBannerBodyType) {
    return http.post<BannerItem>('banners', body)
  },

  update(id: number, body: UpdateBannerBodyType) {
    return http.put<BannerItem>(`banners/${id}`, body)
  },

  delete(id: number) {
    return http.delete<{ message: string }>(`banners/${id}`, undefined)
  },
}

export default bannerApis
