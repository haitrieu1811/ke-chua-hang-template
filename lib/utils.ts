/* eslint-disable @typescript-eslint/no-explicit-any */

import authApis from '@/apis/auth.api'
import { TokenPayload } from '@/constants/types'
import { EntityError } from '@/lib/http'
import {
  clearAuthLS,
  getAccessTokenFromLS,
  getRefreshTokenFromLS,
  setAccessTokenToLS,
  setRefreshTokenToLS,
} from '@/lib/storage'
import jsonwebtoken, { DecodeOptions } from 'jsonwebtoken'
import { UseFormSetError } from 'react-hook-form'
export { cn } from 'cn'

const removeSpecialCharacter = (text: string): string => {
  text = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
  text = text.replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
  return text
}

export const generateNameId = (name: string, id: number) => {
  return removeSpecialCharacter(name).replace(/\s/g, '-') + `-i-${id}`
}

export const getIdFromNameId = (nameId: string) => {
  const arr = nameId.split('-i-')
  return arr[arr.length - 1]
}

/**
 * Xóa đi ký tự `/` đầu tiên của path
 */
export const normalizePath = (path: string) => {
  return path.startsWith('/') ? path.slice(1) : path
}

export const jwtDecoded = (token: string, options?: DecodeOptions & { complete: true }) => {
  const decoded = jsonwebtoken.decode(token, options) as unknown as TokenPayload
  return decoded
}

export const handleErrorApi = ({
  error,
  setError,
  duration,
}: {
  error: any
  setError?: UseFormSetError<any>
  duration?: number
}) => {
  if (error instanceof EntityError && setError) {
    console.log(error.payload)

    error.payload.message.forEach((item) => {
      setError(item.field, {
        type: 'server',
        message: item.message,
      })
    })
  } else {
    // toast({
    //   title: "Lỗi",
    //   description: error?.payload?.message ?? "Lỗi không xác định",
    //   variant: "destructive",
    //   duration: duration ?? 5000,
    // });
  }
}

export const isBrowser = typeof window !== 'undefined'

export const handleCheckAndRefreshToken = async (params?: { onError?: () => void; onSuccess?: () => void }) => {
  const accessToken = getAccessTokenFromLS()
  const refreshToken = getRefreshTokenFromLS()
  if (!accessToken || !refreshToken) return // Chưa đăng nhập thì không xử lý
  const decodedAccessToken = jwtDecoded(accessToken)
  const decodedRefreshToken = jwtDecoded(refreshToken)
  /**
   * Thời điểm hết hạn của token được tính theo epochtime (s)
   * còn khi sử dụng `new Date().getTime()` thì sẽ nhận được
   * epochtime (ms) nên chúng ta phải chia 1000 để chuyển đổi sang
   * epochtime (s)
   */
  const now = new Date().getTime() / 1000 - 1
  /**
   * Hết phiên đăng nhập (hết hạn refresh token)
   */
  if (decodedRefreshToken.exp <= now) {
    clearAuthLS()
    return params?.onError?.()
  }
  /**
   * Ví dụ: nếu thời gian hết hạn của access token là 10s thì
   * cứ 1/3 thời gian hết hạn access token (3s) sẽ cho refresh token lại
   * một lần
   *
   * Thời hạn còn lại của access token được tính theo công thức:
   * decodedAccessToken.exp - now
   *
   * Thời gian hết hạn của access token dựa trên công thức:
   * decodedAccessToken.exp - decodedAccessToken.iat
   */
  if (decodedAccessToken.exp - now < (decodedAccessToken.exp - decodedAccessToken.iat) / 3) {
    try {
      const res = await authApis.refreshToken()
      setAccessTokenToLS(res.payload.accessToken)
      setRefreshTokenToLS(res.payload.refreshToken)
      params?.onSuccess?.()
    } catch {
      params?.onError?.()
    }
  }
}
