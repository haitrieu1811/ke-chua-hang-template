import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const PRIVATE_PATHS = ['/dashboard']
const AUTH_PATHS = ['/dang-nhap']

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const refreshToken = request.cookies.get('refreshToken')?.value

  const isPrivatePath = PRIVATE_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  )
  const isAuthPath = AUTH_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  )

  // Chưa đăng nhập (không có refreshToken) -> chặn vào dashboard, đẩy về trang đăng nhập
  if (isPrivatePath && !refreshToken) {
    return NextResponse.redirect(new URL('/dang-nhap', request.url))
  }

  // Đã đăng nhập (có refreshToken) -> chặn vào trang đăng nhập, đẩy về dashboard
  if (isAuthPath && refreshToken) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/dang-nhap'],
}
