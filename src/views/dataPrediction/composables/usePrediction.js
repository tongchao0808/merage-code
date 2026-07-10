import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { getPredictionTrainingList, executeModelPrediction } from '@/api/machineLearning'
import { downloadGet } from '@/utils/request'

export function usePrediction() {
  const availableModels = ref([])
  const loadingModels = ref(false)
  const selectedTrainingId = ref('')
  const selectedModelId = ref('')
  const uploadedFile = ref(null)
  const batchProcessing = ref(false)
  const batchProgress = ref(0)
  const batchResults = ref([])
  const predictionFileUrl = ref('')
  const downloadUrl = ref('')
  const predictionStats = ref({
    total: 0,
    class0: 0,
    class0Name: '-',
    class1: 0,
    class1Name: '-',
    avgProb: '0%'
  })

  // 获取可用模型列表
  const fetchAvailableModels = async () => {
    loadingModels.value = true
    try {
      const response = await getPredictionTrainingList()
      if (response.code === 200 && response.data) {
        availableModels.value = response.data.map((item) => {
          let trainingResult = {}
          try {
            trainingResult = JSON.parse(item.trainingResult || '{}')
          } catch (e) {
            console.error('解析训练结果失败:', e)
          }

          return {
            id: item.id,
            modelId: item.modelId,
            targetColumn: item.targetColumn,
            modelName: item.modelName,
            algorithmId: item.algorithmId,
            filePath: item.filePath,
            trainingResult: trainingResult,
          }
        })
      }
    } catch (error) {
      ElMessage.error('获取模型列表失败')
      console.error(error)
    } finally {
      loadingModels.value = false
    }
  }

  // 处理模型选择变化
  const handleModelChange = (trainingId) => {
    const model = availableModels.value.find((m) => m.id === trainingId)
    if (model) {
      selectedModelId.value = model.modelId
    }
  }

  // 批量统计（从API响应中获取）
  const batchStats = computed(() => predictionStats.value)

  // 上传成功处理
  const handleUploadSuccess = (fileInfo) => {
    uploadedFile.value = {
      fileName: fileInfo.filename,
      fileSize: formatFileSize(fileInfo.fileSize),
      rows: fileInfo.rowCount,
      columns: fileInfo.colCount,
      format: fileInfo.fileType.toUpperCase(),
      url: fileInfo.url,
    }
    // ElMessage.success('文件上传成功')
  }

  // 上传失败处理
  const handleUploadError = (error) => {
    ElMessage.error('文件上传失败')
    console.error(error)
  }

  // 格式化文件大小
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  // 重置上传
  const resetUpload = () => {
    uploadedFile.value = null
  }

  // 开始批量预测
  const startBatchPrediction = async () => {
    if (!uploadedFile.value) {
      ElMessage.warning('请先上传文件')
      return
    }

    if (!selectedTrainingId.value || !selectedModelId.value) {
      ElMessage.warning('请先选择模型')
      return
    }

    batchProcessing.value = true
    batchProgress.value = 0

    try {
      const progressInterval = setInterval(() => {
        if (batchProgress.value < 90) {
          batchProgress.value += 10
        }
      }, 500)

      const response = await executeModelPrediction({
        trainingId: selectedTrainingId.value,
        modelId: selectedModelId.value,
        filePath: uploadedFile.value.url,
      })

      clearInterval(progressInterval)
      batchProgress.value = 100

      if (response.code === 200 && response.data) {
        setTimeout(() => {
          showBatchResults(response.data)
        }, 500)
      } else {
        throw new Error(response.msg || '预测失败')
      }
    } catch (error) {
      batchProcessing.value = false
      batchProgress.value = 0
      ElMessage.error(error.message || '批量预测失败')
      console.error(error)
    }
  }

  // 显示批量结果
  const showBatchResults = (data) => {
    if (!data || !data.prediction_file_info?.minio_url) {
      ElMessage.error('预测结果数据格式错误')
      batchProcessing.value = false
      return
    }

    // 设置文件URL用于分页加载
    predictionFileUrl.value = data.prediction_file_info.minio_url
    downloadUrl.value = data.prediction_file_info.minio_url
    
    // 计算统计信息
    if (data.predictions ) {
      const predictions = data.predictions
    //   const probabilities = data.probabilities
      const total = predictions.length
    //   const classCount = {}
      
    //   predictions.forEach((pred) => {
    //     classCount[pred] = (classCount[pred] || 0) + 1
    //   })

    //   const classes = Object.keys(classCount).slice(0, 2)
    //   const avgProb = Math.floor(
    //     probabilities.reduce((sum, probs) => sum + Math.max(...probs), 0) / total * 100
    //   )

      predictionStats.value = {
        total,
        model_id:data.model_id,
        // class0: classCount[classes[0]] || 0,
        // class0Name: classes[0] || '-',
        // class1: classCount[classes[1]] || 0,
        // class1Name: classes[1] || '-',
        // avgProb: `${avgProb}%`,
      }
    }

    // 标记有结果（用于显示结果组件）
    batchResults.value = [{ hasResults: true }]
    batchProcessing.value = false

    ElMessage.success(`批量预测完成，共 ${predictionStats.value.total} 条记录`)
  }

  // 下载结果
  const downloadResults = () => {
    if (downloadUrl.value) {
      // 从 URL 中提取文件名
      const urlParts = downloadUrl.value.split('/')
      const filename = urlParts[urlParts.length - 1] || `prediction_results_${Date.now()}.csv`
      
      downloadGet(downloadUrl.value, filename)
    } else {
      ElMessage.error('下载链接不存在')
    }
  }

  // 重置批量预测
  const resetBatch = () => {
    uploadedFile.value = null
    batchProcessing.value = false
    batchProgress.value = 0
    batchResults.value = []
    predictionFileUrl.value = ''
    downloadUrl.value = ''
    predictionStats.value = {
      total: 0,
      class0: 0,
      class0Name: '-',
      class1: 0,
      class1Name: '-',
      avgProb: '0%'
    }
  }

  return {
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
  }
}
