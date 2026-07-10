import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import {listTrainingResults, getTrainingInfo, getTrainingModelInfo, removeTrainingResult, getAlgorithmList, updateTrainingStatusMetrics } from "@/api/machineLearning"

export function useModelData() {
  const modelList = ref([])
  const loading = ref(false)
  const algorithmMap = ref({})
  
  const pagination = reactive({
    pageNum: 1,
    pageSize: 10,
    total: 0
  })

  const fetchAlgorithmMap = async () => {
    try {
      const response = await getAlgorithmList()
      if (response.code === 200 && response.data) {
        const map = {}
        Object.keys(response.data).forEach(learnType => {
          const taskTypes = response.data[learnType]
          Object.keys(taskTypes).forEach(taskType => {
            const algorithms = taskTypes[taskType]
            if (Array.isArray(algorithms)) {
              algorithms.forEach(algo => {
                map[algo.id] = {name:algo.algorithmName,taskType:algo.taskType}
              })
            }
          })
        })
        algorithmMap.value = map
      }
    } catch (error) {
      console.error('获取算法列表失败:', error)
    }
  }

  const getAlgorithmName = (algorithmId) => {
    return algorithmMap.value[algorithmId] || `算法${algorithmId}`
  }

  const fetchModelList = async () => {
    loading.value = true
    try {
      const response = await listTrainingResults({
        pageNum: pagination.pageNum,
        pageSize: pagination.pageSize
      })
      if (response.code === 200 && response.rows) {
        pagination.total = response.total || 0
        
        modelList.value = response.rows.map(item => {
          let trainingResult = {}
          let parametersMap = {}
          
          try {
            trainingResult = JSON.parse(item.trainingResult || '{}')
            parametersMap = JSON.parse(item.parametersMap || '{}')
          } catch (e) {
            console.error('解析JSON失败:', e)
          }
          
          const status = item.status
          const metrics = trainingResult.evaluation_metrics || {}
       
          return {
            ...item,
            id: item.id,
            modelId: item.modelId,
            modelName: item.modelName, 
            algorithm: getAlgorithmName(item.algorithmId).name,
            taskType: getAlgorithmName(item.algorithmId).taskType,
            algorithmId: item.algorithmId,
            status: status,
            metricsAccuracy: item.metricsAccuracy ? `${(item.metricsAccuracy * 100).toFixed(2)}%` : '/',
            metricsRecall: item.metricsRecall ? `${(item.metricsRecall * 100).toFixed(2)}%` : '/',
            metricsF1: item.metricsF1 ? parseFloat(item.metricsF1).toFixed(3) : '/',
            metricsRocAuc: item.metricsRocAuc ? parseFloat(item.metricsRocAuc ).toFixed(3): '/',
            mae: metrics.mae ? metrics.mae.toFixed(3) : '/',
            mse: metrics.mse ? metrics.mse.toFixed(3) : '/',
            createTime: item.createTime,
  
            trainingTime: trainingResult.training_duration || '/',
            dataSource: item.filePath,
            trainSamples: trainingResult.training_data_info?.sample_size || '/',
            valSamples: '/',
            featureCount: trainingResult.training_data_info?.feature_count || '/',
            targetColumn: item.targetColumn,
            params: parametersMap,
            rawData: item,
            metrics: metrics,
          }
        })
      }
    } catch (error) {
      ElMessage.error('获取模型列表失败')
      console.error(error)
    } finally {
      loading.value = false
    }
  }

  const fetchModelDetail = async (model) => {
    loading.value = true
    try {
      const response = await getTrainingInfo(model.id)
      if (response.code === 200 && response.data) {
        const detailData = response.data
        
        let trainingResult = {}
        let parametersMap = {}
        
        try {
          trainingResult = JSON.parse(detailData.trainingResult || '{}')
          parametersMap = JSON.parse(detailData.parametersMap || '{}')
        } catch (e) {
          console.error('解析JSON失败:', e)
        }

        const modelInfoResponse = await getTrainingModelInfo({ modelId: model.modelId })
        let modelMetrics = {}
        let chartData = {}
        
        if (modelInfoResponse.code === 200 && modelInfoResponse.data?.data?.length > 0) {
          const modelData = modelInfoResponse.data.data[0]
          if (modelData.metrics) {
            modelMetrics = modelData.metrics.metrics || {}
            chartData = modelData.metrics.charts || {}
          }
          
          // 检查状态是否不一致，如果不一致则调用更新接口
          if (modelInfoResponse.data?.data?.length > 0 && 
              modelInfoResponse.data?.data[0].status !== response.data.status) {
            try {
              await updateTrainingStatusMetrics(model.id)
              console.log('状态已更新')
            } catch (error) {
              console.error('更新状态失败:', error)
            }
          }
        }
        
        const metrics = Object.keys(modelMetrics).length > 0 ? modelMetrics : (trainingResult.evaluation_metrics || {})
        const hasClassificationMetrics = metrics.accuracy || metrics.precision || metrics.recall
        const modelType = hasClassificationMetrics ? 'classification' : 'regression'
        
        return {
          ...model,
          algorithm: getAlgorithmName(detailData.algorithmId).name,
          taskType:getAlgorithmName(detailData.algorithmId).taskType,
          type: modelType,
          trainingTime: trainingResult.training_duration || '/',
          dataSource: detailData.filePath,
          trainSamples: trainingResult.training_data_info?.sample_size || '/',
          valSamples: trainingResult.validation_data_info?.sample_size || '/',
          featureCount: trainingResult.training_data_info?.feature_count || '/',
          targetColumn: detailData.targetColumn,
          params: parametersMap,
          metrics: metrics,
          chartData: chartData,
          crossValidationMethod: detailData.crossValidationMethod,
          crossValidationFolds: detailData.crossValidationFolds,
          validationTestSize: detailData.validationTestSize,
          validationRandomState: detailData.validationRandomState
        }
      } else {
        ElMessage.error(response.msg || '获取模型详情失败')
        return null
      }
    } catch (error) {
      ElMessage.error('获取模型详情失败')
      console.error(error)
      return null
    } finally {
      loading.value = false
    }
  }

  const deleteModel = async (modelId) => {
    try {
      const response = await removeTrainingResult(modelId)
      if (response.code === 200) {
        ElMessage.success('删除成功')
        return true
      } else {
        ElMessage.error(response.msg || '删除失败')
        return false
      }
    } catch (error) {
      ElMessage.error('删除失败')
      console.error(error)
      return false
    }
  }

  return {
    modelList,
    loading,
    pagination,
    algorithmMap,
    fetchAlgorithmMap,
    getAlgorithmName,
    fetchModelList,
    fetchModelDetail,
    deleteModel
  }
}
