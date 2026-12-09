'use client'

import { usePathname, useRouter } from 'next/navigation'
import React from 'react'

import { handleCheckAndRefreshToken } from '@/lib/utils'

const UNAUTHORRIZED_PATHS = ['/login', '/refresh-token']

export default function RefreshToken() {
  const router = useRouter()
  const pathname = usePathname()

  React.useEffect(() => {
    /**
     * Các trang không cần đăng nhập thì công cần
     * thực hiện refresh token
     */
    if (UNAUTHORRIZED_PATHS.includes(pathname)) return

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let interval: any = null

    handleCheckAndRefreshToken({
      onError: () => {
        clearInterval(interval)
        router.push('/login')
      },
    })

    const TIMEOUT = 1000
    interval = setInterval(() => {
      handleCheckAndRefreshToken({
        onError: () => {
          clearInterval(interval)
          router.push('/login')
        },
      })
    }, TIMEOUT)

    return () => {
      clearInterval(interval)
    }
  }, [pathname, router])

  return null
}
