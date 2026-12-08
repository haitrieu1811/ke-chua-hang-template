/* eslint-disable @typescript-eslint/no-explicit-any */

import { TokenPayload } from '@/constants/types'
import { EntityError } from '@/lib/http'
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
