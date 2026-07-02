<script setup lang="ts">
import { ref } from 'vue'
import { message } from 'ant-design-vue'
import { getUploadUrl, uploadToMinio } from '@/api/upload'

interface UploadRecord {
  uid: string
  objectName: string
  originalName: string
  fileSize: number
  mimeType: string
  etag: string
  url: string
}

const uploading = ref(false)
const records = ref<UploadRecord[]>([])

const testLog = () => {
  console.log('testLog',records.value[0])
}
async function handleUpload(info: any) {
  const file = info.file as File
  if (!file) return

  uploading.value = true
  try {
    const res = await getUploadUrl(file.name)
    if (res.code !== 200 || !res.data) {
      message.error(res.message || '获取上传地址失败')
      return
    }

    const etag = await uploadToMinio(res.data.presignedUrl, file)

    const record: UploadRecord = {
      uid: Date.now().toString(),
      objectName: res.data.objectName,
      originalName: file.name,
      fileSize: file.size,
      mimeType: file.type,
      etag,
      url: URL.createObjectURL(file),
    }
    records.value.push(record)
    message.success(`上传成功: ${res.data.objectName}`)
  } catch (e: any) {
    message.error(e?.message || '上传失败')
  } finally {
    uploading.value = false
  }
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}
</script>

<template>
  <div style="padding: 24px">
    <h3>文件上传测试</h3>
        <a-button @click="testLog">
        <template #icon></template>
        测试输出
      </a-button>
    <a-upload
      :custom-request="handleUpload"
      :show-upload-list="false"
      :multiple="false"
    >
      <a-button :loading="uploading">
        <template #icon></template>
        选择文件上传
      </a-button>
    </a-upload>

    <a-divider v-if="records.length" />

    <div v-if="records.length">
      <h4>上传记录</h4>
      <a-list :data-source="records">
        <template #renderItem="{ item }">
          <a-list-item>
            <a-list-item-meta>
              <template #avatar>
                <img :src="item.url" style="width: 48px; height: 48px; object-fit: cover; border-radius: 4px" />
              </template>
              <template #title>{{ item.originalName }}</template>
              <template #description>
                <a-descriptions size="small" :column="1" style="margin-top: 4px">
                  <a-descriptions-item label="objectName">
                    <a-typography-text copyable code>{{ item.objectName }}</a-typography-text>
                  </a-descriptions-item>
                  <a-descriptions-item label="originalName">{{ item.originalName }}</a-descriptions-item>
                  <a-descriptions-item label="fileSize">{{ formatSize(item.fileSize) }}</a-descriptions-item>
                  <a-descriptions-item label="mimeType">
                    <a-tag>{{ item.mimeType }}</a-tag>
                  </a-descriptions-item>
                  <a-descriptions-item label="etag">
                    <a-typography-text copyable code>{{ item.etag }}</a-typography-text>
                  </a-descriptions-item>
                </a-descriptions>
              </template>
            </a-list-item-meta>
          </a-list-item>
        </template>
      </a-list>
    </div>
  </div>
</template>
