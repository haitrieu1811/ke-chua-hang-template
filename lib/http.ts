/* eslint-disable @typescript-eslint/no-explicit-any */
import ENV_CONFIG from '@/config'
import PATH from '@/constants/path'
import {
  clearAuthLS,
  getAccessTokenFromLS,
  setAccessTokenExpiresAtToLS,
  setAccessTokenToLS,
  setAccountToLS,
  setRefreshTokenExpiresAtToLS,
  setRefreshTokenToLS,
} from '@/lib/storage'
import { isBrowser, jwtDecoded, normalizePath } from '@/lib/utils'
import { redirect } from 'next/navigation'

const ENTITY_ERROR_STATUS = 422
const UNAUTHORIZED_ERROR_STATUS = 401

type CustomOptions = Omit<RequestInit, 'method'> & {
  baseUrl?: string
}

export class HttpError extends Error {
  status: number
  payload: any

  constructor({ status, payload, message = 'Lỗi HTTP!' }: { status: number; payload: any; message?: string }) {
    super(message)
    this.status = status
    this.payload = payload
  }
}

type EntityErrorPayload = {
  error: string
  statusCode: number
  message: {
    field: string
    message: string
  }[]
}

export class EntityError extends HttpError {
  status: typeof ENTITY_ERROR_STATUS
  payload: EntityErrorPayload

  constructor({ status, payload }: { status: typeof ENTITY_ERROR_STATUS; payload: EntityErrorPayload }) {
    super({
      message: 'Lỗi thực thể',
      status,
      payload,
    })
    this.status = status
    this.payload = payload
  }
}

let logoutRequest: null | Promise<any> = null

type BaseHeaders = {
  [k: string]: string
}

const request = async <Response>(
  path: string,
  method: 'GET' | 'PUT' | 'POST' | 'DELETE',
  options?: CustomOptions,
): Promise<{
  status: number
  payload: Response
}> => {
  const baseUrl = options?.baseUrl === undefined ? ENV_CONFIG.NEXT_PUBLIC_API_URL : options.baseUrl
  const fullUrl = `${baseUrl}/${normalizePath(path)}`

  let body: FormData | string | undefined = undefined
  if (options?.body instanceof FormData) {
    body = options.body
  } else if (options?.body) {
    body = JSON.stringify(options.body)
  }

  const baseHeaders: BaseHeaders =
    body instanceof FormData
      ? {}
      : {
          'Content-Type': 'application/json',
        }

  if (isBrowser) {
    const accessToken = getAccessTokenFromLS()
    if (accessToken) {
      baseHeaders.Authorization = `Bearer ${accessToken}`
    }
  }

  const res = await fetch(fullUrl, {
    method,
    headers: {
      ...baseHeaders,
      ...options?.headers,
    },
    body,
  })

  const payload: Response = await res.json()

  const data = {
    status: res.status,
    payload,
  }

  // Xử lý lỗi
  if (!res.ok) {
    // Lỗi 422 (lỗi form)
    if (res.status === ENTITY_ERROR_STATUS) {
      throw new EntityError(
        data as {
          status: typeof ENTITY_ERROR_STATUS
          payload: EntityErrorPayload
        },
      )
    }
    // Lỗi 401 (lỗi token) -> cho logout (trừ trường hợp đăng nhập sai thông tin)
    else if (res.status === UNAUTHORIZED_ERROR_STATUS) {
      const normalizedPath = normalizePath(path)
      if (['api/auth/login', 'auth/login'].includes(normalizedPath)) {
        throw new HttpError(data)
      }

      if (isBrowser) {
        if (!logoutRequest) {
          logoutRequest = fetch('/api/auth/logout', {
            method: 'POST',
          })
          try {
            await logoutRequest
          } catch {
            // Bỏ qua lỗi mạng khi đăng xuất
          } finally {
            clearAuthLS()
            logoutRequest = null
            location.href = PATH.LOGIN
          }
        }
        throw new HttpError(data)
      } else {
        const accessToken = (options?.headers as BaseHeaders)?.Authorization?.split(' ')[1]
        redirect(accessToken ? `${PATH.LOGOUT}?accessToken=${accessToken}` : PATH.LOGOUT)
      }
    } else {
      throw new HttpError(data)
    }
  }

  // Xử lý khi thành công
  if (isBrowser) {
    const normalizedPath = normalizePath(path)
    if (['api/auth/login', 'api/accounts/change-password-v2'].includes(normalizedPath)) {
      const authPayload = (payload as any).data ?? payload
      const { accessToken, refreshToken, account, user } = authPayload
      const decodedAccessToken = jwtDecoded(accessToken)
      const decodedRefreshToken = jwtDecoded(refreshToken)
      setAccessTokenToLS(accessToken)
      setRefreshTokenToLS(refreshToken)
      setAccessTokenExpiresAtToLS(new Date(decodedAccessToken.exp * 1000).toISOString())
      setRefreshTokenExpiresAtToLS(new Date(decodedRefreshToken.exp * 1000).toISOString())
      if (account ?? user) {
        setAccountToLS(account ?? user)
      }
    } else if ((normalizedPath === 'accounts/me' || normalizedPath === 'auth/me') && method === 'PUT') {
      const account = (payload as any).data ?? payload
      setAccountToLS(account)
      window.dispatchEvent(new Event('storage'))
    } else if (normalizedPath === 'api/auth/logout') {
      clearAuthLS()
    }
  }

  return data
}

const http = {
  get<Response>(path: string, options?: Omit<CustomOptions, 'body'>) {
    return request<Response>(path, 'GET', options)
  },

  post<Response>(path: string, body: any, options?: Omit<CustomOptions, 'body'>) {
    return request<Response>(path, 'POST', {
      ...options,
      body,
    })
  },

  put<Response>(path: string, body: any, options?: Omit<CustomOptions, 'body'>) {
    return request<Response>(path, 'PUT', {
      ...options,
      body,
    })
  },

  delete<Response>(path: string, body: any, options?: Omit<CustomOptions, 'body'>) {
    return request<Response>(path, 'DELETE', {
      ...options,
      body,
    })
  },
}

export default http
