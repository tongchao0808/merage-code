<template>
  <div class="dataset-upload">
    <el-upload
      ref="uploadRef"
      drag
      :action="uploadFileUrl"
      :before-upload="handleBeforeUpload"
      :on-error="handleUploadError"
      :on-success="handleUploadSuccess"
      :on-progress="handleProgress"
      :show-file-list="false"
      :headers="headers"
      :accept="accept"
      :disabled="uploading || disabled"
      class="dataset-upload-uploader"
    >
      <div class="flex flex-col items-center justify-center  px-5">
        <img 
          src="@/assets/images/upload.svg" 
          alt="upload" 
          class="upload-icon mb-[8px]"
          :style="{ opacity: uploading || disabled ? 0.5 : 1 }"
        />
        <div class="text-[14px] text-[#000000e0]  mb-2">拖拽文件到此处</div>
        <!-- <div class="text-sm text-gray-500 mb-6">或点击选择文件</div> -->
        <el-button type="primary" :disabled="uploading || disabled" class="upload-button mb-4 px-8 py-3 text-base">
          {{ uploading ? '上传中...' : disabled ? '已有文件，请先移除' : '或点击选择文件' }}
        </el-button>
        <div class="text-[12px] text-[#00000073]">
          仅支持{{ fileTypeText }}格式，最大{{ fileSize }}MB
        </div>
      </div>
    </el-upload>

    <!-- 上传进度 -->
    <div v-if="uploading" class="mt-4">
      <div class="text-sm  mb-2">正在上传...</div>
      <el-progress :percentage="uploadProgress" :stroke-width="10" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, getCurrentInstance } from 'vue'
import { getToken } from '@/utils/auth'

const props = defineProps({
  // 文件大小限制(MB)
  fileSize: {
    type: Number,
    default: 100
  },
  // 文件类型, 例如['csv', 'xlsx']
  fileType: {
    type: Array,
    default: () => ['csv']
  },
  // 上传接口地址
  action: {
    type: String,
    default: '/minIo/upload'
  },
  // 禁用上传
  disabled: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['success', 'error', 'progress'])

const { proxy } = getCurrentInstance()
const uploadRef = ref()
const uploading = ref(false)
const uploadProgress = ref(0)
const baseUrl = import.meta.env.VITE_APP_BASE_API
const uploadFileUrl = ref(baseUrl + props.action)
const headers = ref({ Authorization: 'Bearer ' + getToken() })

// 接受的文件类型
const accept = computed(() => {
  return props.fileType.map(type => `.${type}`).join(',')
})

// 文件类型文本
const fileTypeText = computed(() => {
  return props.fileType.map(type => `.${type}`).join('、')
})

// 上传前校验
function handleBeforeUpload(file) {
  // 校验文件类型
  if (props.fileType.length) {
    const fileName = file.name.split('.')
    const fileExt = fileName[fileName.length - 1].toLowerCase()
    const isTypeOk = props.fileType.includes(fileExt)
    if (!isTypeOk) {
      proxy.$modal.msgError(`文件格式不正确，请上传${fileTypeText.value}格式文件!`)
      return false
    }
  }
  
  // 校验文件大小
  if (props.fileSize) {
    const isLt = file.size / 1024 / 1024 < props.fileSize
    if (!isLt) {
      proxy.$modal.msgError(`上传文件大小不能超过 ${props.fileSize} MB!`)
      return false
    }
  }
  
  uploading.value = true
  uploadProgress.value = 0
  return true
}

// 上传进度
function handleProgress(event) {
  uploadProgress.value = Math.floor(event.percent)
  emit('progress', uploadProgress.value)
}

// 上传成功
function handleUploadSuccess(res, file) {
  uploading.value = false
  uploadProgress.value = 100
  
  if (res.code === 200 && res.data) {
    proxy.$modal.msgSuccess('文件上传成功!')
    // 返回数据结构: {filename, fileSize, colCount, rowCount, fileType, url, status}
    emit('success', {
      filename: res.data.filename || file.name,
      fileSize: res.data.fileSize || file.size,
      colCount: res.data.colCount || 0,
      rowCount: res.data.rowCount || 0,
      fileType: res.data.fileType || file.name.split('.').pop().toLowerCase(),
      url: res.data.url || res.data,
      status: res.data.status || 'success',
      response: res
    })
  } else {
    proxy.$modal.msgError(res.msg || '上传失败')
    emit('error', res)
  }
  
  // 重置进度
  setTimeout(() => {
    uploadProgress.value = 0
  }, 1500)
}

// 上传失败
function handleUploadError(err) {
  uploading.value = false
  uploadProgress.value = 0
  proxy.$modal.msgError('上传文件失败，请重试')
  emit('error', err)
}

// 清空上传
function clearFiles() {
  uploadRef.value?.clearFiles()
  uploading.value = false
  uploadProgress.value = 0
}

// 暴露方法
defineExpose({
  clearFiles
})
</script>

<style scoped lang="scss">
.dataset-upload {
  width: 100%;
  
  .upload-icon {
    width: 44px;
    height: auto;
    transition: opacity 0.3s;
  }
}
.dataset-upload-uploader{
    :deep(.el-upload-dragger){
        padding: 16px;
    }
}
</style>
