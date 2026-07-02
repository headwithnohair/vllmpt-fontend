import axios from 'axios'

const BASE_URL ="/api"

/** 获取预签名上传URL */
export async function getUploadUrl(fileName: string) {
  const res = await axios.post(`${BASE_URL}/file/upload/UploadUrl`, { fileName })
  return res.data as {
    code: number
    message: string
    data: {
      objectName: string
      presignedUrl: string
    } | null
  }
}

/** 上传文件到MinIO，返回 etag */
export async function uploadToMinio(presignedUrl: string, file: File): Promise<string> {
  const res = await axios.put(presignedUrl, file, {
    headers: { 'Content-Type': file.type || 'application/octet-stream' }
  })
  return (res.headers['etag'] || '').replace(/^"|"$/g, '')
}

// export async function checkFileExist(UploadRecord: UploadRecord) {
//   const res = await axios.post(`${BASE_URL}/file/upload/UploadUrl`, { fileName })
//   return res.data as {
//     code: number
//     message: string
//     data: {
//       objectName: string
//       presignedUrl: string
//     } | null
//   }
// }
