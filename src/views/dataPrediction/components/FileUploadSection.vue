<template>
  <div class="col-span-3" style="border-radius: 8px; border: 1px solid rgba(0, 0, 0, 0.15)">
    <div class="container-header">
      <span class="text-black font-medium">批量预测</span>
    </div>
    <div class="container-content">
      <div class="flex gap-4">
        <!-- 上传区域 -->
        <div :class="uploadedFile ? 'w-1/2' : 'w-full'" class="transition-all duration-300">
          <DatasetUpload
            ref="uploadRef"
            :file-size="100"
            :file-type="['csv']"
            :disabled="disabled"
            action="/minIo/upload"
            @success="$emit('success', $event)"
            @error="$emit('error', $event)"
          />
        </div>

        <!-- 文件信息区域 -->
        <div v-if="uploadedFile" class="w-1/2 transition-all duration-300">
          <div class="file-info-container h-full">
            <div class="flex justify-between items-center mb-3">
              <div class="flex items-center gap-2">
                <!-- <img src="@/assets/images/csv-icon.svg" alt="csv" class="w-5 h-5" /> -->
                <svg-icon icon-class="csv-icon" ></svg-icon>
                <span class="text-sm font-medium text-black">{{ uploadedFile.fileName }}</span>
                <span class="text-xs text-black/60">({{ uploadedFile.fileSize }})</span>
              </div>
              <button @click="$emit('remove')" class="text-sm text-red-400 hover:text-red-300">
                移除
              </button>
            </div>

            <div class="grid grid-cols-3 gap-3 text-xs mb-4">
              <div class="flex justify-between">
                <span class="text-black/60">行数:</span>
                <span class="font-medium text-black">{{ uploadedFile.rows }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-black/60">列数:</span>
                <span class="font-medium text-black">{{ uploadedFile.columns }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-black/60">格式:</span>
                <span class="font-medium text-black">{{ uploadedFile.format }}</span>
              </div>
            </div>

            <!-- 处理进度 -->
            <div v-if="processing">
              <div class="flex justify-between items-center mb-2">
                <span class="text-sm text-black/90">正在处理批量预测...</span>
                <span class="text-sm font-medium text-blue-400">{{ progress }}%</span>
              </div>
              <el-progress :percentage="progress" :stroke-width="8" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import DatasetUpload from '@/components/DatasetUpload/index.vue'

defineProps({
  disabled: {
    type: Boolean,
    default: false
  },
  uploadedFile: {
    type: Object,
    default: null
  },
  processing: {
    type: Boolean,
    default: false
  },
  progress: {
    type: Number,
    default: 0
  }
})

defineEmits(['success', 'error', 'remove'])
</script>

<style scoped lang="scss">
.container-header {
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.container-content {
  padding: 20px;
}

.file-info-container {
  padding: 20px;
  border-radius: 8px;
  border: 2px dashed #d9d9d9;
  background-color: rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
</style>
