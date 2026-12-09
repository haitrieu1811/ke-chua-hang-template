import authApis from '@/apis/auth.api'
import { jwtDecoded } from '@/lib/utils'
import { cookies } from 'next/headers'

export async function POST() {
  const cookieStore = await cookies()
  const refreshToken = cookieStore.get('refreshToken')?.value

  if (!refreshToken) {
    return Response.json(
      {
        message: 'Không nhận được refresh token.',
      },
      {
        status: 401,
      },
    )
  }

  try {
    const { payload } = await authApis.sRefreshToken({
      refreshToken,
    })
    const { accessToken: resAccessToken, refreshToken: resRefreshToken } = payload
    const decodedAccessToken = jwtDecoded(resAccessToken)
    const decodedRefreshToken = jwtDecoded(resRefreshToken)
    cookieStore.set('accessToken', resAccessToken, {
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      secure: true,
      expires: decodedAccessToken.exp * 1000,
    })
    cookieStore.set('refreshToken', resRefreshToken, {
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      secure: true,
      expires: decodedRefreshToken.exp * 1000,
    })
    return Response.json(payload, {
      status: 200,
    })
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    return Response.json(
      {
        message: error.message ?? 'Có lỗi xảy ra.',
      },
      {
        status: 401,
      },
    )
  }
}
