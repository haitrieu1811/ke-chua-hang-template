import { generateNameId } from '@/lib/utils'

const PATH = {
  HOME: '/',
  INTRODUCE: '/gioi-thieu',
  SOLUTION: '/giai-phap',
  PRODUCT: '/san-pham',
  PRODUCT_DETAIL: (name: string, id: number) => generateNameId(name, id),
  ARTICLES: '/bai-viet',
  ARTICLE_DETAIL: (name: string, id: number) => generateNameId(name, id),
  CONTACT: '/lien-he',
  CHRISTMAS_PROMO: '/landing/khuyen-mai-giang-sinh',

  LOGIN: '/auth/login',
  REFRESH_TOKEN: '/auth/refresh-token',
  LOGOUT: '/auth/logout',

  DASHBOARD: '/dashboard',
  DASHBOARD_ANALYTICS: '/dashboard/analytics',
  DASHBOARD_BANNER: '/dashboard/banner',
  DASHBOARD_PRODUCT_CATEGORIES: '/dashboard/product-categories',
  DASHBOARD_PRODUCTS: '/dashboard/products',
  DASHBOARD_POST_CATEGORIES: '/dashboard/post-categories',
  DASHBOARD_POSTS: '/dashboard/posts',
  DASHBOARD_QUOTES: '/dashboard/quotes',
  DASHBOARD_USERS: '/dashboard/users',
  DASHBOARD_SETTING: '/dashboard/setting',
} as const

export default PATH
