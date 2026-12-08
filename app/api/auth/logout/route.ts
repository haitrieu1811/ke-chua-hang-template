import { cookies } from 'next/headers'

import authApis from '@/apis/auth.api'

export async function POST() {
  const cookieStore = await cookies()
  const refreshToken = cookieStore.get('refreshToken')?.value

  if (refreshToken) {
    try {
      await authApis.sLogout({ refreshToken })
    } catch {
      // Vẫn tiếp tục xóa cookie ở client ngay cả khi token đã hết hạn hoặc bị thu hồi
    }
  }

  cookieStore.delete('accessToken')
  cookieStore.delete('refreshToken')

  return Response.json({
    message: 'Đăng xuất thành công',
  })
}
