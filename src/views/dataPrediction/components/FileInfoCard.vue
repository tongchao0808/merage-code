<template>
  <div class="prediction-container">
    <div class="container-content">
      <div class="flex justify-between items-center mb-3">
        <div class="flex items-center gap-2">
          <!-- <img src="@/assets/images/csv-icon.svg" alt="csv" class="w-5 h-5" /> -->
           <svg-icon icon-class="csv-icon" ></svg-icon>
          <span class="text-sm font-medium text-black">{{ fileInfo.fileName }}</span>
          <span class="text-xs text-black/60">({{ fileInfo.fileSize }})</span>
        </div>
        <button @click="$emit('remove')" class="text-sm text-red-400 hover:text-red-300">
          移除
        </button>
      </div>

      <div class="grid grid-cols-3 gap-3 text-xs mb-4">
        <div class="flex justify-between">
          <span class="text-black/60">行数:</span>
          <span class="font-medium text-black">{{ fileInfo.rows }}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-black/60">列数:</span>
          <span class="font-medium text-black">{{ fileInfo.columns }}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-black/60">格式:</span>
          <span class="font-medium text-black">{{ fileInfo.format }}</span>
        </div>
      </div>

      <!-- 处理进度 -->
      <div v-if="processing">
        <div class="flex justify-between items-center mb-2">
          <span class="text-sm text-black/90">正在处理批量预测...</span>
          <span class="text-sm font-medium text-blue-400">{{ progress }}%</span>
        </div>
        <el-progress :percentage="progress" :stroke-width="8" />

        <div class="flex justify-end gap-2 mt-3">
          <el-button type="primary" size="small" loading>处理中</el-button>
        </div>
      </div>

      <!-- 开始处理按钮 -->
      <div v-else class="flex justify-end">
        <el-button
          type="primary"
          @click="$emit('start')"
          :disabled="disabled"
        >
          开始批量预测
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  fileInfo: {
    type: Object,
    required: true
  },
  processing: {
    type: Boolean,
    default: false
  },
  progress: {
    type: Number,
    default: 0
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

defineEmits(['remove', 'start'])
</script>

<style scoped lang="scss">
.prediction-container {
  border-radius: 12px;
  border: 1px solid #FFF;
background: #FAFAFA;
  backdrop-filter: blur(8px);
  overflow: hidden;
}

.container-content {
  padding: 20px;
}
</style>
