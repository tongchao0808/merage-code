<template>
  <div class="data-preview">
    <div v-if="loading" class="loading-container">
      <el-icon class="is-loading" :size="40">
        <Loading />
      </el-icon>
      <div class="mt-4 text-gray-500">加载中...</div>
    </div>

    <div v-else-if="tableData.length > 0">
      <!-- 数据统计信息 -->
      <!-- <div class="preview-header mb-4 flex justify-between items-center">
        <div class="text-sm text-black">
          <template v-if="showPagination">
            共 <span class="font-semibold text-blue-600">{{ totalElements }}</span> 条数据，
          </template>
          <template v-else>
            显示前 <span class="font-semibold text-blue-600">{{ tableData.length }}</span> 条数据，
          </template>
          <span class="font-semibold text-blue-600">{{ tableColumns.length }}</span> 列
        </div>
        
      </div> -->

      <!-- 数据表格 -->
      <el-table
        :data="tableData"
        border
        stripe
        :max-height="maxHeight"
        style="width: 100%"
        class="custom-table"
      >
        <el-table-column
          type="index"
          label="序号"
          width="60"
          align="center"
          fixed
        />
        <el-table-column
          v-for="col in tableColumns"
          :key="col"
          :prop="col"
          :label="col"
          min-width="120"
          show-overflow-tooltip
        >
          <template #default="{ row }">
            <span>{{ row[col] }}</span>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div v-if="showPagination" class="preview-footer mt-4 flex justify-end">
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

    <el-empty v-else description="暂无数据" />
  </div>
</template>

<script setup>
import { ref, watch, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Loading } from '@element-plus/icons-vue'
import { readFilesPage } from '@/api/machineLearning'

const props = defineProps({
  // 数据源URL（必填）
  fileUrl: {
    type: String,
    required: true
  },
  // 预览数量限制（不设置则显示全部+分页）
  limit: {
    type: Number,
    default: 0
  },
  // 表格最大高度
  maxHeight: {
    type: [Number, String],
    default: 500
  }
})

const emit = defineEmits(['loaded'])

const loading = ref(false)
const tableData = ref([])
const tableColumns = ref([])
const totalElements = ref(0)
const currentPage = ref(1)
const pageSize = ref(20)

// 是否显示分页（limit为0时显示分页）
const showPagination = computed(() => props.limit === 0)

// 加载数据
const loadData = async (pageNum = 1, size = null) => {
  if (!props.fileUrl) {
    ElMessage.error('文件URL不能为空')
    return
  }

  try {
    loading.value = true
    
    const params = {
      fileUrl: props.fileUrl,
      pageNum: pageNum,
      pageSize: size || (props.limit > 0 ? props.limit : pageSize.value)
    }
    
    const res = await readFilesPage(params)
    
    if (res.code === 200 && res.data) {
      tableColumns.value = res.data.headers || []
      tableData.value = res.data.data || []
      totalElements.value = res.data.totalElements || 0
      
      emit('loaded', {
        columns: tableColumns.value,
        data: tableData.value,
        total: totalElements.value
      })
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

// 刷新数据
const refresh = () => {
  currentPage.value = 1
  loadData(1)
}

// 重置
const reset = () => {
  currentPage.value = 1
  pageSize.value = 20
  tableData.value = []
  tableColumns.value = []
  totalElements.value = 0
}

// 监听fileUrl变化，自动加载数据
watch(() => props.fileUrl, (newUrl) => {
  if (newUrl) {
    reset()
    loadData()
  }
}, { immediate: true })

// 暴露方法
defineExpose({
  reset,
  refresh,
  loadData
})
</script>

<style scoped lang="scss">
.data-preview {
  width: 100%;

  .loading-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 60px 20px;
  }

  .preview-header {
    padding: 12px 16px;
    // background: ;
    border-radius: 4px;
  }

  .preview-footer {
    padding: 16px 0;
  }

  :deep(.el-table) {
    font-size: 13px;

    .el-table__header th {
      background: #f5f7fa;
      color: #606266;
      font-weight: 600;
    }

    .el-table__body td {
      padding: 8px 0;
    }
  }
}
</style>
