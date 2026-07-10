<template>
  <div class="custom-card">
    <div class="card-header">
      <span class="">特征详细分析</span>
    </div>
    <div class="card-body">
      <div class="feature-list">
        <div
          v-for="option in featureOptions"
          :key="option.value"
          class="feature-item"
        >
          <span class="feature-name">{{ option.label }}</span>
          <span class="feature-dots"></span>
          <div class="feature-stats">
            <div class="stat-mean">均值：{{ getFeatureMean(option.value) }}</div>
            <div class="stat-std">标准差：{{ getFeatureStd(option.value) }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  featureOptions: Array,
  edaData: Object
})

const getFeatureMean = (featureName) => {
  if (!props.edaData || !props.edaData.summary) return '-'
  const summary = props.edaData.summary[featureName]
  if (!summary || summary.mean === null) return '-'
  return summary.mean.toFixed(2)
}

const getFeatureStd = (featureName) => {
  if (!props.edaData || !props.edaData.summary) return '-'
  const summary = props.edaData.summary[featureName]
  if (!summary || summary.std === null) return '-'
  return summary.std.toFixed(2)
}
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
  max-height: 400px;
  overflow-y: auto;
}

.feature-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.feature-name {
  color: rgba(0, 0, 0, 0.88);
  font-size: 14px;
  white-space: nowrap;
  flex-shrink: 0;
}

.feature-dots {
  flex: 1;
  height: 1px;
  background-image: linear-gradient(to right, rgba(0, 0, 0, 0.3) 0%, rgba(0, 0, 0, 0.3) 50%, transparent 50%);
  background-size: 8px 1px;
  background-repeat: repeat-x;
  margin: 0 8px;
}

.feature-stats {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  flex-shrink: 0;
}

.stat-mean {
  color: rgba(0, 0, 0, 0.88);
  font-size: 14px;
  white-space: nowrap;
}

.stat-std {
  color: rgba(0, 0, 0, 0.45);
  font-size: 12px;
  white-space: nowrap;
}


</style>
