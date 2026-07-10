<template>
  <div class="chart-container">
    <div class="chart-header">
      <div class="flex gap-2">
        <button 
          v-for="tab in tabs"
          :key="tab.value"
          :class="['chart-tab-btn', { 'active': activeChart === tab.value }]"
          @click="$emit('update:activeChart', tab.value)"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <div ref="chartContainer" class="w-full h-[500px] p-4"></div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  activeChart: {
    type: String,
    required: true
  },
  tabs: {
    type: Array,
    required: true
  },
  chartOptions: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['update:activeChart'])

const chartContainer = ref(null)
let chartInstance = null

const initChart = () => {
  if (!chartContainer.value) return
  
  if (chartInstance) {
    chartInstance.dispose()
  }
  
  chartInstance = echarts.init(chartContainer.value)
  updateChart()
}

const updateChart = () => {
  if (!chartInstance || !props.chartOptions) return
  chartInstance.setOption(props.chartOptions, true)
}

watch(() => props.chartOptions, () => {
  updateChart()
}, { deep: true })

onMounted(() => {
  initChart()
})

onBeforeUnmount(() => {
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
})

defineExpose({
  initChart
})
</script>

<style scoped lang="scss">
.chart-container {
  border-radius: 12px;
  border-radius: 12px;
border: 1px solid #FFF;
background: #FAFAFA;
  backdrop-filter: blur(8px);
  overflow: hidden;
}

.chart-header {
  padding: 2px;
  display: flex;
  margin-top: 16px;
  margin-left: 16px;
  width: fit-content;
  justify-content: space-between;
  align-items: center;
  border-radius: 4px;
  background: #EEF1F6;
}

.chart-tab-btn {
  padding: 0 10px;
  border-radius: 4px;
  height: 24px;
  color: rgba(0, 0, 0, 0.88);
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
  
  &:hover {
   
 color: #4D6DE4;
background: #FFF;

  }
  
  &.active {
 color: #4D6DE4;
background: #FFF;
box-shadow: 0 2px 4px 0 rgba(0, 0, 0, 0.02), 0 1px 6px 0 rgba(0, 0, 0, 0.02), 0 1px 2px 0 rgba(0, 0, 0, 0.03);
  }
}
</style>
