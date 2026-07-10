<template>
  <div class="prediction-container">
    <div class="container-header">
      <span class="text-black font-medium">预测结果</span>
      <div class="flex gap-2">
        <el-button @click="$emit('download')" >
          <el-icon><Download /></el-icon>
          <span>下载预测结果CSV</span>
        </el-button>
        <el-button @click="$emit('reset')" >
          <span>重新上传</span>
        </el-button>
      </div>
    </div>

    <div class="container-content">
      <!-- 统计概览 -->
      <div class="grid grid-cols-3 gap-4 mb-5">
        <div class="stat-card bg-[#E8F2FF]">
            <div class="stat-label">样本数</div>
          <div class="stat-value text-blue-400">{{ stats.total }}</div>
          
        </div>
         <div class="stat-card bg-[#E3FEFF]">
              <div class="stat-label">特征维度</div>
          <div class="stat-value text-red-400">{{ dataColumns.length }}</div>
        
        </div>
        <!-- <div class="stat-card">
          <div class="stat-value text-red-400">{{ stats.class0 }}</div>
          <div class="stat-label">{{ stats.class0Name }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-value text-green-400">{{ stats.class1 }}</div>
          <div class="stat-label">{{ stats.class1Name }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-value text-orange-400">{{ stats.avgProb }}</div>
          <div class="stat-label">平均置信度</div>
        </div> -->
        <div class="stat-card bg-[#F6EEFF]">
          <div class="stat-label">模型id</div>
          <div class="stat-value text-orange-400">{{ stats.model_id }}</div>
         
        </div>
      </div>

      <!-- 数据表格 -->
      <div v-if="loading" class="loading-container">
        <el-icon class="is-loading" :size="40">
          <Loading />
        </el-icon>
        <div class="mt-4 text-black/70">加载中...</div>
      </div>

      <div v-else>
        <el-table :data="tableData"
            stripe

         style="width: 100%" max-height="700" >
          <!-- <el-table-column type="index" label="序号" width="80" fixed /> -->
          
          <!-- 预测结果列 -->
          <el-table-column
            v-for="col in predictionColumns"
            :key="col.prop"
            :prop="col.prop"
            :label="col.label"
            :width="col.width"
            :min-width="col.minWidth"
            fixed
          >
            <template #default="{ row }">
              <el-tag v-if="col.prop === 'prediction'" type="primary">
                {{ row[col.prop] }}
              </el-tag>
              <span v-else>{{ formatProbability(row[col.prop]) }}</span>
            </template>
          </el-table-column>

          <!-- 其他数据列 -->
          <el-table-column
            v-for="col in dataColumns"
            :key="col"
            :prop="col"
            :label="col"
            min-width="120"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <span>{{ formatValue(row[col]) }}</span>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="mt-4 flex justify-end">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="totalElements"
            layout="total, sizes, prev, pager, next, jumper"
            @current-change="handlePageChange"
            @size-change="handlePageSizeChange"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Download, Loading } from '@element-plus/icons-vue'
import { readFilesPage } from '@/api/machineLearning'

const props = defineProps({
  fileUrl: {
    type: String,
    required: true
  },
  stats: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['download', 'reset'])

const loading = ref(false)
const tableData = ref([])
const allColumns = ref([])
const totalElements = ref(0)
const currentPage = ref(1)
const pageSize = ref(20)

// 预测结果相关的列（固定在前面）
const predictionColumns = computed(() => {
  const cols = []
  if (allColumns.value.includes('prediction')) {
    cols.push({ prop: 'prediction', label: '预测结果', width: 150 })
  }
  
  // 添加概率列
  const probCols = allColumns.value.filter(col => col.startsWith('probability_class_'))
  probCols.forEach((col, index) => {
    cols.push({ prop: col, label: `类别${index}概率`, minWidth: 120 })
  })
  
  return cols
})

// 其他数据列
const dataColumns = computed(() => {
  const predictionRelatedCols = ['prediction', ...allColumns.value.filter(col => col.startsWith('probability_class_'))]
  return allColumns.value.filter(col => !predictionRelatedCols.includes(col))
})

// 格式化值
const formatValue = (value) => {
  if (value === null || value === undefined) return '-'
  if (typeof value === 'number') {
    return value.toFixed(4)
  }
  return value
}

// 格式化概率值（保留4位小数）
const formatProbability = (value) => {
  if (value === null || value === undefined) return '-'
  const num = parseFloat(value)
  if (isNaN(num)) return value
  return num.toFixed(4)
}

// 加载数据
const loadData = async (pageNum = 1, size = null) => {
  if (!props.fileUrl) {
    return
  }

  try {
    loading.value = true
    
    const params = {
      fileUrl: props.fileUrl,
      pageNum: pageNum,
      pageSize: size || pageSize.value
    }
    
    const res = await readFilesPage(params)
    
    if (res.code === 200 && res.data) {
      allColumns.value = res.data.headers || []
      tableData.value = res.data.data || []
      totalElements.value = res.data.totalElements || 0
    } else {
      throw new Error(res.msg || '加载数据失败')
    }
  } catch (error) {
    ElMessage.error(error.message || '加载数据失败')
    console.error('Load data error:', error)
  } finally {
    loading.value = false
  }
}

// 页码变化
const handlePageChange = (page) => {
  currentPage.value = page
  loadData(page, pageSize.value)
}

// 每页数量变化
const handlePageSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  loadData(1, size)
}

// 监听 fileUrl 变化
watch(() => props.fileUrl, (newUrl) => {
  if (newUrl) {
    currentPage.value = 1
    loadData()
  }
}, { immediate: true })
</script>

<style scoped lang="scss">
.prediction-container {
  border-radius: 12px;
  border: 1px solid #FFF;
background: #FAFAFA;
  backdrop-filter: blur(8px);
  overflow: hidden;
}

.container-header {
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.container-content {
  padding: 20px;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 6px;
  background: rgba(60, 32, 180, 0.4);
  color: #fff;
  border: 1px solid rgba(189, 172, 255, 0.5);
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;

  &:hover {
    background: rgba(60, 32, 180, 0.8);
    box-shadow: 0 0 8px 0 rgba(239, 251, 255, 0.2);
  }
}

.stat-card {
  text-align: left;
  padding: 20px;
  border-radius: 8px;
//   background: rgba(85, 32, 245, 0.2);
//   border: 1px solid rgba(189, 172, 255, 0.3);
}

.stat-value {
  font-size: 28px;
  font-weight: bold;

   color: rgba(0,0,0, 0.88);
}

.stat-label {
  font-size: 14px;
    margin-bottom: 8px;
  color: rgba(0,0,0, 0.88);
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
}



// :deep(.el-pagination) {
//   .el-pagination__total,
//   .el-pagination__jump {
//     color: #fff;
//   }
  
//   .btn-prev,
//   .btn-next,
//   .el-pager li {
//     background: rgba(85, 32, 245, 0.3);
//     color: #fff;
//     border: 1px solid rgba(189, 172, 255, 0.3);
    
//     &:hover {
//       color: #31BAFF;
//       border-color: #31BAFF;
//     }
    
//     &.is-active {
//       color: #31BAFF;
//       border-color: #31BAFF;
//       background: rgba(49, 186, 255, 0.2);
//     }
    
//     &.is-disabled {
//       color: rgba(255, 255, 255, 0.3);
//       background: rgba(85, 32, 245, 0.1);
//     }
//   }
  
// //   .el-select {
// //     .el-input__wrapper {
// //       background: rgba(85, 32, 245, 0.3);
// //       border-color: rgba(189, 172, 255, 0.3);
// //       box-shadow: none;
      
// //       .el-input__inner {
// //         color: #fff;
// //       }
// //     }
// //   }
// }
</style>
