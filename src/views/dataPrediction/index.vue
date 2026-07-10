<template>
  <div class="p-5 min-h-[calc(100vh-100px)]">
    <!-- 模型选择和上传区域 -->
    <div
      v-if="!batchResults.length"
      class="prediction-container p-[16px] mb-5"
    >
      <div class="grid grid-cols-4 gap-5 mb-5">
        <ModelSelector
          v-model="selectedTrainingId"
          :models="availableModels"
          :loading="loadingModels"
          @change="handleModelChange"
        />

        <FileUploadSection
          :disabled="!!uploadedFile"
          :uploaded-file="uploadedFile"
          :processing="batchProcessing"
          :progress="batchProgress"
          @success="handleUploadSuccess"
          @error="handleUploadError"
          @remove="resetUpload"
        />
      </div>

      <!-- 开始处理按钮 -->
      <div class="flex justify-end">
        <el-button
          type="primary"
          size="large"
          @click="startBatchPrediction"
          :disabled="!selectedTrainingId || !selectedModelId || !uploadedFile || batchProcessing"
          :loading="batchProcessing"
        >
          <img v-if="!batchProcessing" src="@/assets/images/circle-check.svg" alt="check" class="w-5 h-5 mr-2" />
          {{ batchProcessing ? '处理中...' : '开始预测' }}
        </el-button>
      </div>
    </div>

    <!-- 批量结果看板 -->
    <PredictionResults
      v-if="batchResults.length"
      :file-url="predictionFileUrl"
      :stats="batchStats"
      @download="downloadResults"
      @reset="resetBatch"
    />
  </div>
</template>

<script setup name="dataPrediction">
import { onMounted } from 'vue'
import ModelSelector from './components/ModelSelector.vue'
import FileUploadSection from './components/FileUploadSection.vue'
import PredictionResults from './components/PredictionResults.vue'
import { usePrediction } from './composables/usePrediction'

const {
  availableModels,
  loadingModels,
  selectedTrainingId,
  selectedModelId,
  uploadedFile,
  batchProcessing,
  batchProgress,
  batchResults,
  predictionFileUrl,
  batchStats,
  fetchAvailableModels,
  handleModelChange,
  handleUploadSuccess,
  handleUploadError,
  resetUpload,
  startBatchPrediction,
  downloadResults,
  resetBatch
} = usePrediction()

onMounted(() => {
  fetchAvailableModels()
})
</script>

<style scoped lang="scss">
.prediction-container {
  border-radius: 12px;
  border: 1px solid #FFF;
background: #FAFAFA;
  backdrop-filter: blur(8px);
  overflow: hidden;
}
</style>
