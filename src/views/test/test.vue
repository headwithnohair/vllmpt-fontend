<script setup lang="ts">
import { ref } from 'vue'
import { message } from 'ant-design-vue'
import { getUploadUrl, uploadToMinio, indexFile } from '@/api/upload'

interface UploadRecord {
  uid: string
  objectName: string
  originalName: string
  fileSize: number
  mimeType: string
  etag: string
  url: string
  indexed: boolean
}

const uploading = ref(false)
const indexing = ref(false)
const selectedIndex = ref<number>(-1)
const records = ref<UploadRecord[]>([])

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
      indexed: false,
    }
    records.value.push(record)
    message.success(`上传成功: ${res.data.objectName}`)
  } catch (e: any) {
    message.error(e?.message || '上传失败')
  } finally {
    uploading.value = false
  }
}

async function handleIndexFile() {
  if (selectedIndex.value < 0 || selectedIndex.value >= records.value.length) {
    message.warning('请先选择一条上传记录')
    return
  }
  const item = records.value[selectedIndex.value]
  indexing.value = true
  try {
    const res = await indexFile({
      objectName: item.objectName,
      fileSize: item.fileSize,
      MimeType: item.mimeType,
      etag: item.etag,
    })
    if (res.code !== 200) {
      message.error(res.message || '向量化失败')
      return
    }
    
    item.indexed = true
    message.success(`向量化成功: ${res.data}`)
  } catch (e: any) {
    message.error(e?.message || '向量化失败')
  } finally {
    indexing.value = false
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
    <h3>文件上传 & 向量化测试</h3>

    <a-space style="margin-bottom: 16px">
      <a-upload
        :custom-request="handleUpload"
        :show-upload-list="false"
        :multiple="false"
      >
        <a-button :loading="uploading">选择文件上传</a-button>
      </a-upload>

      <a-button
        type="primary"
        :loading="indexing"
        :disabled="selectedIndex < 0"
        @click="handleIndexFile"
      >
      
        向量化入库
      </a-button>
    </a-space>

    <a-divider v-if="records.length" />

    <div v-if="records.length">
      <h4>上传记录（点击选中后再向量化）</h4>
      <a-list :data-source="records">
        <template #renderItem="{ item, index }">
          <a-list-item
            :style="{
              cursor: 'pointer',
              background: selectedIndex === index ? '#e6f4ff' : '',
              border: selectedIndex === index ? '1px solid #1677ff' : '1px solid transparent',
              borderRadius: '8px',
              padding: '12px',
              marginBottom: '8px',
            }"
            @click="selectedIndex = index"
          >
            <a-list-item-meta>
              <template #avatar>
                <img :src="item.url" style="width: 48px; height: 48px; object-fit: cover; border-radius: 4px" />
              </template>
              <template #title>
                {{ item.originalName }}
                <a-tag v-if="item.indexed" color="green" style="margin-left: 8px">已入库</a-tag>
              </template>
              <template #description>
                <a-descriptions size="small" :column="1" style="margin-top: 4px">
                  <a-descriptions-item label="objectName">
                    <a-typography-text copyable code>{{ item.objectName }}</a-typography-text>
                  </a-descriptions-item>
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
