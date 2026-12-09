import http from '@/lib/http'

export type CategoryTranslationItem = {
  id: number
  languageId: string
  name: string
  description: string | null
  createdAt: string
  updatedAt: string
}

export type CategoryItem = {
  id: number
  slug: string
  sortOrder: number
  isActive: boolean
  translations: CategoryTranslationItem[]
  createdAt: string
  updatedAt: string
}

export type GetCategoriesResType = {
  data: CategoryItem[]
  total: number
}

export type CategoryTranslationInput = {
  languageId: string
  name: string
  description?: string | null
}

export type CreateCategoryBodyType = {
  slug: string
  sortOrder?: number
  isActive?: boolean
  translations: CategoryTranslationInput[]
}

export type UpdateCategoryBodyType = Partial<CreateCategoryBodyType>

const createCategoryApis = (endpoint: string) => ({
  list(params?: { languageId?: string; isActive?: boolean; search?: string }) {
    const search = new URLSearchParams()
    if (params?.languageId) search.set('languageId', params.languageId)
    if (params?.isActive !== undefined) search.set('isActive', String(params.isActive))
    if (params?.search) search.set('search', params.search)
    const query = search.toString()
    return http.get<GetCategoriesResType>(query ? `${endpoint}?${query}` : endpoint)
  },

  create(body: CreateCategoryBodyType) {
    return http.post<CategoryItem>(endpoint, body)
  },

  update(id: number, body: UpdateCategoryBodyType) {
    return http.put<CategoryItem>(`${endpoint}/${id}`, body)
  },

  delete(id: number) {
    return http.delete<{ message: string }>(`${endpoint}/${id}`, undefined)
  },
})

export const productCategoryApis = createCategoryApis('product-categories')
export const postCategoryApis = createCategoryApis('post-categories')
