import http from '@/lib/http'
import { LoginBodyType, LoginResType } from '@/schemas/auth.schema'

const LOGIN_API_ENDPOINT = 'auth/login'
const LOGOUT_API_ENDPOINT = 'auth/logout'

const authApis = {
  // Đăng nhập từ Next client đến Next server
  login(body: LoginBodyType) {
    return http.post<LoginResType>('api/auth/login', body, {
      baseUrl: '',
    })
  },

  // Đăng nhập từ Next server đến server chính
  sLogin(body: LoginBodyType) {
    return http.post<LoginResType>(LOGIN_API_ENDPOINT, body)
  },

  // Đăng xuất từ Next client đến Next server
  logout() {
    return http.post<{ message: string }>('api/auth/logout', null, {
      baseUrl: '',
    })
  },

  // Đăng xuất từ Next server đến server chính
  sLogout(body: { refreshToken: string }) {
    return http.post<{ message: string }>(LOGOUT_API_ENDPOINT, body)
  },
}

export default authApis
