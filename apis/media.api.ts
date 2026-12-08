import http from '@/lib/http'

export type UploadImageResType = {
  filename: string
  url: string
}

const mediaApis = {
  uploadImage(file: File) {
    const formData = new FormData()
    formData.append('file', file)
    return http.post<UploadImageResType>('media/images/upload', formData)
  },
}

export default mediaApis
