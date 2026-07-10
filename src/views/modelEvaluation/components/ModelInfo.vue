<template>
  <div class="space-y-5">
    <div class="info-container">
      <div class="info-header flex items-center justify-between">
        <span class="text-black font-medium">模型信息</span>
      </div>
      <div class="info-content space-y-3 text-sm">
        <div
          v-for="item in infoItems"
          :key="item.label"
          class="flex justify-between gap-4"
        >
          <span class="text-black/70 whitespace-nowrap"
            >{{ item.label }}：</span
          >
          <span :class="['font-medium text-black', item.class]">{{
            item.value
          }}</span>
        </div>
      </div>
    </div>

    <div class="info-container">
      <div class="info-header">
        <span class="text-black font-medium">详细参数</span>
      </div>
      <div
        class="info-content space-y-2 text-xs font-mono max-h-[300px] overflow-y-auto"
      >
        <div
          v-for="(value, key) in params"
          :key="key"
          class="flex justify-between gap-4"
        >
          <span class="text-black/70 whitespace-nowrap">{{ key }}:</span>
          <span class="font-medium text-black">{{ value }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  modelData: {
    type: Object,
    required: true,
  },
});

const infoItems = computed(() => [
  { label: "算法", value: props.modelData.algorithm },
  { label: "目标列", value: props.modelData.targetColumn },
  { label: "训练耗时", value: props.modelData.trainingTime },
  {
    label: "样本来源",
    value: props.modelData.dataSource,
    class: "text-xs break-all",
  },
  { label: "训练样本", value: props.modelData.trainSamples },
  { label: "验证样本", value: props.modelData.valSamples },
  { label: "特征数量", value: props.modelData.featureCount },
  { label: "测试集比例", value: props.modelData.validationTestSize },
  { label: "随机种子", value: props.modelData.validationRandomState },
  { label: "交叉验证", value: props.modelData.crossValidationMethod },
  { label: "验证折数", value: props.modelData.crossValidationFolds },
]);

const params = computed(() => props.modelData.params || {});
</script>

<style scoped lang="scss">
.info-container {
  border-radius: 12px;

  border: 1px solid #fff;
  background: #fafafa;
  backdrop-filter: blur(8px);
  overflow: hidden;
}

.info-header {
  padding: 16px 20px;
  border-bottom: 1px solid rgba(189, 172, 255, 0.3);
}

.info-content {
  padding: 20px;
}
</style>
