<template>
  <div class="grid grid-cols-5 gap-4">
    <div 
      v-for="metric in metrics" 
      :key="metric.key"
      class="metric-card"
    >
      <div class="metric-content">
        <div class="metric-label">{{ metric.label }}</div>
        <div class="metric-value">{{ metric.value }}</div>
      </div>
      <div class="metric-icon" v-if="metric.icon">
        <img :src="metric.icon" :alt="metric.label" />
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  metrics: {
    type: Array,
    required: true
  }
})
</script>

<style scoped lang="scss">
.metric-card {
  border-radius: 12px;

border: 1px solid #FFF;
background: #FAFAFA;
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.metric-content {
  flex: 1;
}

.metric-label {

  font-size: 14px;
  margin-bottom: 8px;
}

.metric-value {

  font-size: 28px;
  font-weight: bold;
}

.metric-icon {
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  
  img {
    width: 100%;
    height: 100%;
  }
}
</style>
