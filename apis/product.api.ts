import http from '@/lib/http'

export type ProductTranslationItem = {
  id: number
  productId: number
  languageId: string
  name: string
  description: string | null
  specifications: string | null
  features: string | null
  seoTitle: string | null
  seoDescription: string | null
  authorId: number
  createdAt: string
  updatedAt: string
}

export type ProductItem = {
  id: number
  slug: string | null
  thumbnail: string | null
  images: string | null
  basePrice: number | null
  virtualPrice: number | null
  isActive: boolean
  showOnHome: boolean
  categoryId: number | null
  userId: number | null
  translations: ProductTranslationItem[]
  createdAt: string
  updatedAt: string
}

export type GetProductsResType = {
  data: ProductItem[]
  total: number
}

export type ProductTranslationInput = {
  languageId: string
  name: string
  description?: string | null
  specifications?: string | null
  features?: string | null
  seoTitle?: string | null
  seoDescription?: string | null
}

export type CreateProductBodyType = {
  slug?: string | null
  thumbnail?: string | null
  images?: string | null
  basePrice?: number | null
  virtualPrice?: number | null
  isActive?: boolean
  showOnHome?: boolean
  categoryId?: number | null
  translations: ProductTranslationInput[]
}

export type UpdateProductBodyType = Partial<CreateProductBodyType>

const productApis = {
  list(params?: {
    languageId?: string
    categoryId?: number
    isActive?: boolean
    showOnHome?: boolean
    search?: string
  }) {
    const search = new URLSearchParams()
    if (params?.languageId) search.set('languageId', params.languageId)
    if (params?.categoryId) search.set('categoryId', String(params.categoryId))
    if (params?.isActive !== undefined)
      search.set('isActive', String(params.isActive))
    if (params?.showOnHome !== undefined)
      search.set('showOnHome', String(params.showOnHome))
    if (params?.search) search.set('search', params.search)
    const query = search.toString()
    return http.get<GetProductsResType>(query ? `products?${query}` : 'products')
  },

  getById(id: number) {
    return http.get<ProductItem>(`products/${id}`)
  },

  getBySlug(slug: string) {
    return http.get<ProductItem>(`products/slug/${encodeURIComponent(slug)}`)
  },

  create(body: CreateProductBodyType) {
    return http.post<ProductItem>('products', body)
  },

  update(id: number, body: UpdateProductBodyType) {
    return http.put<ProductItem>(`products/${id}`, body)
  },

  delete(id: number) {
    return http.delete<{ message: string }>(`products/${id}`, undefined)
  },
}

export default productApis
