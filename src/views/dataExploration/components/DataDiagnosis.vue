<template>
  <div class="custom-card h-full">
    <div class="card-header">
      <span class="">数据基本诊断</span>
    </div>
    <div class="card-body">
      <!-- 数据完整性 -->
      <div
        class="mb-4 last:mb-0 p-4"
        style="border-radius: 8px;
background: #EEF1F6;"
      >
        <div class="flex justify-between items-start mb-3">
          <div class="flex-1">
            <div class=" font-medium mb-2" style="font-size: 16px">
              数据完整性
            </div>
            <div class=" opacity-70" style="font-size: 14px">
              整体缺失率：{{ missingRate }}%
            </div>
          </div>
          <span
            class="text-xs px-3 py-1 rounded"
            :style="getCompletenessStyle()"
          >
            {{ getCompletenessLabel() }}
          </span>
        </div>
        <el-progress
          :percentage="100 - missingRate"
          :color="getCompletenessColor()"
          :stroke-width="6"
          :show-text="false"
        />
      </div>

      <!-- 数据质量 -->
      <div
        class="mb-4 last:mb-0 p-4"
        style="border-radius: 8px;
background: #EEF1F6;"
      >
        <div class="flex justify-between items-start mb-3">
          <div class="flex-1">
            <div class=" font-medium mb-2" style="font-size: 16px">
              数据质量
            </div>
            <div class=" opacity-70" style="font-size: 14px">
              发现{{ totalOutlierCount }}个异常值
            </div>
          </div>
          <span
            class="text-xs px-3 py-1 rounded"
            :style="getQualityStyle()"
          >
            {{ getQualityLabel() }}
          </span>
        </div>
        <el-progress
          :percentage="qualityPercentage"
          :color="getQualityColor()"
          :stroke-width="6"
          :show-text="false"
        />
      </div>

      <!-- 特征分布 -->
      <div
        class="mb-4 last:mb-0 p-4"
        style="border-radius: 8px;
background: #EEF1F6;"
      >
        <div class="flex justify-between items-start mb-3">
          <div class="flex-1">
            <div class=" font-medium mb-2" style="font-size: 16px">
              特征分布
            </div>
            <div class=" opacity-70" style="font-size: 14px">
              {{ distributionDescription }}
            </div>
          </div>
          <span
            class="text-xs px-3 py-1 rounded"
            :style="getDistributionStyle()"
          >
            {{ getDistributionLabel() }}
          </span>
        </div>
        <el-progress
          :percentage="distributionPercentage"
          :color="getDistributionColor()"
          :stroke-width="6"
          :show-text="false"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  missingRate: {
    type: [Number, String],
    default: 0
  },
  outlierStatistics: {
    type: Object,
    default: () => ({})
  },
  distributionInfo: {
    type: Object,
    default: () => ({})
  }
})

// 计算总异常值数量
const totalOutlierCount = computed(() => {
  if (!props.outlierStatistics || Object.keys(props.outlierStatistics).length === 0) {
    return 0
  }
  return Object.values(props.outlierStatistics).reduce((sum, stat) => {
    return sum + (stat.outlier_count || 0)
  }, 0)
})

// 计算平均异常值占比
const averageOutlierPercentage = computed(() => {
  if (!props.outlierStatistics || Object.keys(props.outlierStatistics).length === 0) {
    return 0
  }
  const stats = Object.values(props.outlierStatistics)
  const totalPercentage = stats.reduce((sum, stat) => {
    return sum + (stat.outlier_percentage || 0)
  }, 0)
  return stats.length > 0 ? totalPercentage / stats.length : 0
})

// 数据质量百分比（100 - 异常值占比）
const qualityPercentage = computed(() => {
  return Math.max(0, Math.min(100, 100 - averageOutlierPercentage.value))
})

// 计算平均偏度
const averageSkewness = computed(() => {
  if (!props.distributionInfo || Object.keys(props.distributionInfo).length === 0) {
    return 0
  }
  const distributions = Object.values(props.distributionInfo)
  const totalSkewness = distributions.reduce((sum, dist) => {
    return sum + Math.abs(dist.skewness || 0)
  }, 0)
  return distributions.length > 0 ? totalSkewness / distributions.length : 0
})

// 分布类型统计
const distributionTypes = computed(() => {
  if (!props.distributionInfo || Object.keys(props.distributionInfo).length === 0) {
    return { approximately_normal: 0, right_skewed: 0, left_skewed: 0 }
  }
  const types = { approximately_normal: 0, right_skewed: 0, left_skewed: 0 }
  Object.values(props.distributionInfo).forEach(dist => {
    if (dist.distribution_type && types.hasOwnProperty(dist.distribution_type)) {
      types[dist.distribution_type]++
    }
  })
  return types
})

// 分布描述
const distributionDescription = computed(() => {
  const total = Object.keys(props.distributionInfo).length
  if (total === 0) return '分布相对均匀'
  
  const types = distributionTypes.value
  if (types.approximately_normal >= total * 0.7) {
    return '分布相对均匀'
  } else if (types.right_skewed > types.left_skewed) {
    return '分布右偏（正偏）'
  } else if (types.left_skewed > types.right_skewed) {
    return '分布左偏（负偏）'
  } else {
    return '分布较为分散'
  }
})

// 分布百分比（基于偏度，偏度越小越好）
const distributionPercentage = computed(() => {
  const skewness = averageSkewness.value
  // 偏度在0-0.5之间认为是好的，超过1认为是差的
  if (skewness <= 0.5) {
    return 100 - skewness * 40 // 0-0.5 映射到 100-80
  } else if (skewness <= 1) {
    return 80 - (skewness - 0.5) * 40 // 0.5-1 映射到 80-60
  } else {
    return Math.max(30, 60 - (skewness - 1) * 20) // >1 映射到 60-30
  }
})

// 数据完整性样式和标签
const getCompletenessColor = () => {
  const rate = props.missingRate
  if (rate <= 5) return '#67c23a'
  if (rate <= 15) return '#e6a23c'
  return '#f56c6c'
}

const getCompletenessStyle = () => {
  const rate = props.missingRate
  if (rate <= 5) {
    return 'background: rgba(103, 194, 58, 0.2); color: #67c23a; border: 1px solid #67c23a;'
  } else if (rate <= 15) {
    return 'background: rgba(230, 162, 60, 0.2); color: #e6a23c; border: 1px solid #e6a23c;'
  } else {
    return 'background: rgba(245, 108, 108, 0.2); color: #f56c6c; border: 1px solid #f56c6c;'
  }
}

const getCompletenessLabel = () => {
  const rate = props.missingRate
  if (rate <= 5) return '优秀'
  if (rate <= 15) return '良好'
  return '较差'
}

// 数据质量样式和标签
const getQualityColor = () => {
  const percentage = qualityPercentage.value
  if (percentage >= 95) return '#67c23a'
  if (percentage >= 85) return '#e6a23c'
  return '#f56c6c'
}

const getQualityStyle = () => {
  const percentage = qualityPercentage.value
  if (percentage >= 95) {
    return 'background: rgba(103, 194, 58, 0.2); color: #67c23a; border: 1px solid #67c23a;'
  } else if (percentage >= 85) {
    return 'background: rgba(230, 162, 60, 0.2); color: #e6a23c; border: 1px solid #e6a23c;'
  } else {
    return 'background: rgba(245, 108, 108, 0.2); color: #f56c6c; border: 1px solid #f56c6c;'
  }
}

const getQualityLabel = () => {
  const percentage = qualityPercentage.value
  if (percentage >= 95) return '优秀'
  if (percentage >= 85) return '良好'
  return '较差'
}

// 特征分布样式和标签
const getDistributionColor = () => {
  const percentage = distributionPercentage.value
  if (percentage >= 80) return '#18C58E'
  if (percentage >= 60) return '#31BAFF'
  return '#F4981C'
}

const getDistributionStyle = () => {
  const percentage = distributionPercentage.value
  if (percentage >= 80) {
    return 'background: linear-gradient(0deg, rgba(24, 197, 142, 0.15) 0%, rgba(24, 197, 142, 0.15) 100%), #FFF; color: #18C58E; '
  } else if (percentage >= 60) {
    return 'background: linear-gradient(0deg, rgba(49, 186, 255, 0.15) 0%, rgba(49, 186, 255, 0.15) 100%), #FFF;; color: #31BAFF; '
  } else {
    return 'background: linear-gradient(0deg, rgba(244, 152, 28, 0.15) 0%, rgba(244, 152, 28, 0.15) 100%), #FFF;; color: #F4981C; '
  }
}

const getDistributionLabel = () => {
  const percentage = distributionPercentage.value
  if (percentage >= 80) return '正常'
  if (percentage >= 60) return '一般'
  return '较差'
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
}
</style>
