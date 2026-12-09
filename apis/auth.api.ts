import http from '@/lib/http'
import {
  ChangePasswordBodyType,
  LoginBodyType,
  LoginResType,
  RefreshTokenBodyType,
  UpdateProfileBodyType,
  UserProfileType,
} from '@/schemas/auth.schema'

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

  getProfile() {
    return http.get<UserProfileType>('auth/me')
  },

  updateProfile(body: UpdateProfileBodyType) {
    return http.put<UserProfileType>('auth/me', body)
  },

  changePassword(body: ChangePasswordBodyType) {
    return http.put<{ message: string }>('auth/change-password', body)
  },

  sRefreshToken(body: RefreshTokenBodyType) {
    return http.post<LoginResType>('auth/refresh-token', body)
  },

  refreshToken() {
    return http.post<LoginResType>('api/auth/refresh-token', null, {
      baseUrl: '',
    })
  },
}

export default authApis
