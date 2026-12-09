import http from '@/lib/http'

export type UploadImageResType = {
  filename: string
  url: string
}

export type UploadImagesResType = {
  data: UploadImageResType[]
}

const mediaApis = {
  uploadImage(file: File) {
    const formData = new FormData()
    formData.append('file', file)
    return http.post<UploadImageResType>('media/images/upload', formData)
  },

  uploadImages(files: File[]) {
    const formData = new FormData()
    for (const file of files) {
      formData.append('files', file)
    }
    return http.post<UploadImagesResType>('media/images/upload-multiple', formData)
  },
}

export default mediaApis
