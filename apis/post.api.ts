import http from '@/lib/http'

export type PostTranslationItem = {
  id: number
  postId: number
  languageId: string
  title: string
  content: string
  seoTitle: string | null
  seoDescription: string | null
  createdAt: string
  updatedAt: string
}

export type PostItem = {
  id: number
  slug: string | null
  thumbnail: string | null
  isPublished: boolean
  showOnHome: boolean
  categoryId: number | null
  authorId: number
  translations: PostTranslationItem[]
  createdAt: string
  updatedAt: string
}

export type GetPostsResType = {
  data: PostItem[]
  total: number
}

export type PostTranslationInput = {
  languageId: string
  title: string
  content: string
  seoTitle?: string | null
  seoDescription?: string | null
}

export type CreatePostBodyType = {
  slug?: string | null
  thumbnail?: string | null
  isPublished?: boolean
  showOnHome?: boolean
  categoryId?: number | null
  translations: PostTranslationInput[]
}

export type UpdatePostBodyType = Partial<CreatePostBodyType>

const postApis = {
  list(params?: {
    languageId?: string
    categoryId?: number
    isPublished?: boolean
    showOnHome?: boolean
    search?: string
  }) {
    const search = new URLSearchParams()
    if (params?.languageId) search.set('languageId', params.languageId)
    if (params?.categoryId) search.set('categoryId', String(params.categoryId))
    if (params?.isPublished !== undefined)
      search.set('isPublished', String(params.isPublished))
    if (params?.showOnHome !== undefined)
      search.set('showOnHome', String(params.showOnHome))
    if (params?.search) search.set('search', params.search)
    const query = search.toString()
    return http.get<GetPostsResType>(query ? `posts?${query}` : 'posts')
  },

  getById(id: number) {
    return http.get<PostItem>(`posts/${id}`)
  },

  getBySlug(slug: string) {
    return http.get<PostItem>(`posts/slug/${encodeURIComponent(slug)}`)
  },

  create(body: CreatePostBodyType) {
    return http.post<PostItem>('posts', body)
  },

  update(id: number, body: UpdatePostBodyType) {
    return http.put<PostItem>(`posts/${id}`, body)
  },

  delete(id: number) {
    return http.delete<{ message: string }>(`posts/${id}`, undefined)
  },
}

export default postApis
