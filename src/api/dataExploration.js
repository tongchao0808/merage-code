import request from '@/utils/request'

// 开始数据探查
export function startExploration(data) {
  return request({
    url: '/api/data/explore',
    method: 'post',
    data: data
  })
}

// 获取数据集信息
export function getDatasetInfo(datasetId) {
  return request({
    url: `/api/data/info/${datasetId}`,
    method: 'get'
  })
}

// 获取数据预览
export function getDataPreview(datasetId, params) {
  return request({
    url: `/api/data/preview/${datasetId}`,
    method: 'get',
    params: params
  })
}

// 获取缺失值分析
export function getMissingAnalysis(datasetId) {
  return request({
    url: `/api/data/missing/${datasetId}`,
    method: 'get'
  })
}

// 获取特征统计
export function getFeatureStats(datasetId, feature) {
  return request({
    url: `/api/data/feature-stats/${datasetId}`,
    method: 'get',
    params: { feature }
  })
}

// 导出EDA报告
export function exportReport(datasetId) {
  return request({
    url: `/api/data/export-report/${datasetId}`,
    method: 'post',
    responseType: 'blob'
  })
}
