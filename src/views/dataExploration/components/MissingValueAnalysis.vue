<template>
  <div class="custom-card">
    <div class="card-header">
      <span class="">缺失值分析</span>
    </div>
    <div class="card-body">
      <div ref="chartRef" class="w-full h-[300px]"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { initMissingChart } from '../utils/chartUtils'

const props = defineProps({
  edaData: Object
})

const chartRef = ref(null)
let chart = null

const initChart = () => {
  if (props.edaData && chartRef.value) {
    if (chart) {
      chart.dispose()
    }
    chart = initMissingChart(chartRef.value, props.edaData)
  }
}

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
</style>
