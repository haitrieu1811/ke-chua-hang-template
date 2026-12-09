import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import PATH from '@/constants/path'

const PRIVATE_PATHS: string[] = [PATH.DASHBOARD]
const AUTH_PATHS: string[] = [PATH.LOGIN]

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const accessToken = request.cookies.get('accessToken')?.value
  const refreshToken = request.cookies.get('refreshToken')?.value

  const isPrivatePath = PRIVATE_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  )
  const isAuthPath = AUTH_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  )

  // Trường hợp 4: Chưa đăng nhập hoặc refreshToken đã hết hạn -> chặn vào dashboard, đẩy về đăng nhập (hoặc logout nếu còn accessToken)
  if (isPrivatePath && !refreshToken) {
    if (accessToken) {
      return NextResponse.redirect(new URL(PATH.LOGOUT, request.url))
    }
    const url = new URL(PATH.LOGIN, request.url)
    url.searchParams.set('clearTokens', 'true')
    return NextResponse.redirect(url)
  }

  // Trường hợp 3: Lâu ngày vào lại web, accessToken hết hạn nhưng refreshToken còn hạn -> chuyển đến /refresh-token rồi quay lại trang trước
  if (isPrivatePath && !accessToken && refreshToken) {
    const url = new URL(PATH.REFRESH_TOKEN, request.url)
    url.searchParams.set('refreshToken', refreshToken)
    url.searchParams.set('redirect', pathname)
    return NextResponse.redirect(url)
  }

  // Đã đăng nhập (có refreshToken) -> chặn vào trang đăng nhập, đẩy về dashboard
  if (isAuthPath && refreshToken) {
    return NextResponse.redirect(new URL(PATH.DASHBOARD, request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/dang-nhap'],
}
