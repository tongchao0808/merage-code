import request from '@/utils/request'

// ==========================================
// 默认模块 - 文件上传读取
// ==========================================

// POST 文件上传
// Content-Type: multipart/form-data
export function uploadMinIoFile(data) {
  return request({
    url: '/minIo/upload',
    method: 'post',
    data: data
  })
}
 
// POST 从URL读取Excel并分页返回
// 注意：文档显示参数位置为 query
export function readExcelPage(query) {
  return request({
    url: '/api/excel/page',
    method: 'post',
    params: query
  })
}

// POST 从URL读取CSV并分页返回
export function readCsvPage(data) {
  return request({
    url: '/api/csv/page',
    method: 'post',
    data: data
  })
}

// POST 从URL读取CSV/EXCEL并分页返回
export function readFilesPage(data) {
  return request({
    url: '/api/files/page',
    method: 'post',
    data: data
  })
}

// ==========================================
// 封装算法接口
// ==========================================

// GET EDA分析 - 对上传的CSV文件进行EDA分析
export function analyzeEda(query) {
  return request({
    url: '/machine/analyzeEda',
    method: 'get',
    params: query
  })
}

// POST 数据处理接口
export function processData(data) {
  return request({
    url: '/machine/dataProcess',
    method: 'post',
    data: data
  })
}

// POST 创建新的训练任务
export function createTrainingJob(data) {
  return request({
    url: '/machine/trainingJob',
    method: 'post',
    data: data
  })
}

// POST 执行模型预测
export function executePredictJob(data) {
  return request({
    url: '/machine/predictJob',
    method: 'post',
    data: data
  })
}

// GET 列出所有机器学习模型
export function listModels(query) {
  return request({
    url: '/machine/modelsList',
    method: 'get',
    params: query
  })
}

// GET 获取特定模型的信息
export function getModelInfo(query) {
  return request({
    url: '/machine/modelsInfo',
    method: 'get',
    params: query
  })
}

// ==========================================
// 业务相关接口/数据集接入
// ==========================================

// GET 查询数据集列表
export function listDatasets(query) {
  return request({
    url: '/data/file/list',
    method: 'get',
    params: query
  })
}

// POST 数据集保存
export function addDataset(data) {
  return request({
    url: '/data/file/add',
    method: 'post',
    data: data
  })
}

// GET 根据id,获取详情 (数据集)
export function getDatasetInfo(id) {
  return request({
    url: '/data/file/getInfo/' + id,
    method: 'get'
  })
}
//GET 根据id,删除数据
export function deleteDataset(id) {
  return request({
    url: '/data/file/remove/' + id,
    method: 'get'
  })
}
// 获取最新数据数据集

export function getLatestDataset() {
  return request({
    url: '/data/file/getLatestDataset',
    method: 'get'
  })
}


// ==========================================
// 业务相关接口/数据探查
// ==========================================

// GET 查询数据集列表 (数据探查模块)
export function getProbeDatasetList(query) {
  return request({
    url: '/data/probe/getDatasetList',
    method: 'get',
    params: query
  })
}

// GET 数据探查EDA
export function getProbeEDA(query) {
  return request({
    url: '/data/probe/dataProbeEDA',
    method: 'get',
    params: query
  })
}

// GET 查询数据探查列表
export function listProbeResults(query) {
  return request({
    url: '/data/probe/list',
    method: 'get',
    params: query
  })
}

// GET 根据id,获取详情 (数据探查)
// 文档路径为 /data/probe/getInfo，
export function getProbeInfo(id) {
  return request({
    url: `/data/probe/getInfo/${id}`,
    method: 'get',

  })
}

// GET 根据文件地址数据探查EDA
export function getFileDataEDA(query) {
  return request({
    url: '/data/probe/getDataEDA',
    method: 'get',
    params: query
  })
}
// ==========================================
// 业务相关接口 - 数据预处理 (Pretreatment)
// ==========================================

// GET 查询数据探查列表 (预处理前置)
export function getPretreatmentProbeList(query) {
  return request({
    url: '/data/pretreatment/getDataProbeList',
    method: 'get',
    params: query
  })
}

// GET 获取最新数据探查数据
export function getLatestPretreatmentProbe(query) {
  return request({
    url: '/data/pretreatment/getLatestDataProbe',
    method: 'get',
    params: query
  })
}

// POST 数据预处理
export function executePretreatment(data) {
  return request({
    url: '/data/pretreatment/dataPreProcess',
    method: 'post',
    data: data
  })
}

// GET 查询数据预处理列表
export function listPretreatmentResults(query) {
  return request({
    url: '/data/pretreatment/list',
    method: 'get',
    params: query
  })
}

// GET 数据预处理详情 (Path参数)
export function getPretreatmentInfo(id) {
  return request({
    url: '/data/pretreatment/getInfo/' + id,
    method: 'get'
  })
}

// ==========================================
// 业务相关接口 - 模型训练 (Model Algorithm)
// ==========================================

// GET 查询模型算法列表
export function getAlgorithmList(query) {
  return request({
    url: '/data/algorithm/getAlgorithm',
    method: 'get',
    params: query
  })
}

// GET 根据模型算法id获取参数列表
export function getModelParameters(query) {
  return request({
    url: '/data/parameters/getModelParametersList',
    method: 'get',
    params: query
  })
}

// GET 查询数据预处理列表 (用于训练选择)
export function getTrainingPretreatmentList(query) {
  return request({
    url: '/data/training/getDataPretreatmentList',
    method: 'get',
    params: query
  })
}

// GET 获取最新数据预处理数据
export function getLatestTrainingPretreatment(query) {
  return request({
    url: '/data/training/getLatestDataPretreatment',
    method: 'get',
    params: query
  })
}

// POST 模型训练
export function executeModelTraining(data) {
  return request({
    url: '/data/training/dataModelTraining',
    method: 'post',
    data: data
  })
}

// GET 查询模型训练列表 (评估列表)
export function listTrainingResults(query) {
  return request({
    url: '/data/training/list',
    method: 'get',
    params: query
  })
}

// GET 根据id模型训练详情 (Path参数)
export function getTrainingInfo(id) {
  return request({
    url: '/data/training/getInfo/' + id,
    method: 'get'
  })
}

// GET 根据modelId获取模型训练详情 (Query参数)
export function getTrainingModelInfo(query) {
  return request({
    url: '/data/training/getModelsInfo',
    method: 'get',
    params: query
  })
}

// GET 根据id删除模型训练
export function removeTrainingResult(id) {
  return request({
    url: '/data/training/remove/' + id,
    method: 'get'
  })
}
//  GET 根据id更新状态和相关指标
export function updateTrainingStatusMetrics(id) {
  return request({
    url: '/data/training/updateStatusMetrics/' + id,
    method: 'get'
  })
}
// 数据预处理查询数据集列表

export function getTrainingDataSetList(query) {
  return request({
    url: '/data/training/getDataSetList',
    method: 'get',
    params: query
  })
}

// ==========================================
// 业务相关接口 - 预测 
// ==========================================

// GET 查询模型训练列表

export function getPredictionTrainingList(query) {
  return request({
    url: '/data/prediction/getModelTrainingList',
    method: 'get',
    params: query
  })
}
// POST 数据预测
export function executeModelPrediction(data) {
  return request({
    url: '/data/prediction/dataPredict',
    method: 'post',
    data: data
  })
}

