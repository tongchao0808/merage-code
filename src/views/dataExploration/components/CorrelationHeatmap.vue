<template>
  <div class="custom-card">
    <div class="card-header">
      <span class="">相关性矩阵（热力图）</span>
    </div>
    <div class="card-body">
      <div class="flex gap-5">
        <!-- 热力图 -->
        <div class="flex-1">
          <div ref="chartRef" class="w-full h-[500px]"></div>
        </div>

        <!-- 字段选择列表 -->
        <div class="w-64 flex-shrink-0 flex flex-col">
          <!-- 字段列表容器 -->
          <div class="field-list-container">
            <!-- 标题 -->
            <div class="field-list-header">
              <span class="text-sm font-medium">字段列表</span>
            </div>

            <!-- 内容区域 -->
            <div class="field-list-content">
              <!-- 搜索框 -->
              <el-input
                :model-value="searchQuery"
                @update:model-value="$emit('update:searchQuery', $event)"
                placeholder="字段名称"
                clearable
                size="small"
                class="mb-3"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>

              <!-- 字段列表（带滚动条） -->
              <div class="field-list-scroll">
                <el-checkbox-group
                  :model-value="selectedFields"
                  @update:model-value="$emit('update:selectedFields', $event)"
                >
                  <div class="flex flex-col gap-2">
                    <el-checkbox
                      v-for="field in filteredFields"
                      :key="field.value"
                      :label="field.value"
                      class="ml-0"
                    >
                      <span class="">{{ field.label }}</span>
                    </el-checkbox>
                  </div>
                </el-checkbox-group>

                <!-- 无搜索结果提示 -->
                <div
                  v-if="filteredFields.length === 0"
                  class="text-center py-4 text-sm"
                  style="color: rgba(0, 0, 0, 0.45)"
                >
                  未找到匹配的字段
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { initHeatmapChart, updateHeatmapChart } from '../utils/chartUtils'

const props = defineProps({
  edaData: Object,
  selectedFields: Array,
  searchQuery: String,
  availableFields: Array
})

defineEmits(['update:selectedFields', 'update:searchQuery'])

const chartRef = ref(null)
let chart = null

const filteredFields = computed(() => {
  if (!props.searchQuery) {
    return props.availableFields
  }
  const query = props.searchQuery.toLowerCase()
  return props.availableFields.filter(
    field =>
      field.label.toLowerCase().includes(query) ||
      field.value.toLowerCase().includes(query)
  )
})

const initChart = () => {
  if (chartRef.value && props.edaData) {
    if (chart) {
      chart.dispose()
    }
    chart = initHeatmapChart(chartRef.value, props.selectedFields, props.edaData)
  }
}

watch(() => props.selectedFields, (newFields) => {
  if (chart && props.edaData) {
    updateHeatmapChart(chart, newFields, props.edaData)
  }
}, { deep: true })

watch(() => props.edaData, (newData) => {
  if (newData) {
    nextTick(() => {
      initChart()
    })
  }
})

const handleResize = () => {
  chart?.resize()
}

onMounted(() => {
  nextTick(() => {
    initChart()
  })
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  chart?.dispose()
})
</script>

<style scoped>
.custom-card {
  border-radius: 12px;
  border: 1px solid #FFF;
  background: #FAFAFA;
  backdrop-filter: blur(8px);
  overflow: hidden;
}

.card-header {
  padding: 18px 20px;
  font-weight: 500;
  font-size: 16px;
}

.card-body {
  padding: 20px;
}

.field-list-container {
  border-radius: 8px;
  border: 1px solid rgba(0, 0, 0, 0.15);
  overflow: hidden;
  background: #fff;
}

.field-list-header {
  border-radius: 8px 8px 0 0;
  border-bottom: 1px solid rgba(5, 5, 5, 0.06);
  background: #F0F0F0;
  padding: 12px 16px;
  color: rgba(0, 0, 0, 0.88);
}

.field-list-content {
  padding: 16px;
}

.field-list-scroll {
  max-height: 300px;
  overflow-y: auto;
}
</style>
