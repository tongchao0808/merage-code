<template>
  <div class="custom-card">
    <div class="card-header text-[#000] ">
      <span >数据集信息概览</span>
    </div>
    <div class="card-body">
      <div class="grid grid-cols-4 gap-5">
        <div
          class="flex items-center justify-between p-5 rounded-lg"
          style="border-radius: 8px;
background: #E8F2FF;"
        >
          <div>
            <div class=" mb-1" style="font-size: 14px">总样本数</div>
            <div class=" font-bold" style="font-size: 28px">
              {{ datasetInfo.samples }}
            </div>
          </div>
          <img src="@/assets/images/zybs_ico.svg" alt="总样本数" class="w-12 h-12" />
        </div>
        <div
          class="flex items-center justify-between p-5 rounded-lg"
          style="border-radius: 8px;
background: #F6EEFF;"
        >
          <div>
            <div class=" mb-1" style="font-size: 14px">特征数</div>
            <div class=" font-bold" style="font-size: 28px">
              {{ datasetInfo.features }}
            </div>
          </div>
          <img src="@/assets/images/tzs_ico.svg" alt="特征数" class="w-12 h-12" />
        </div>
        <div
          class="flex items-center justify-between p-5 rounded-lg"
          style="border-radius: 8px;
background: #FFF2E2;"
        >
          <div>
            <div class=" mb-1" style="font-size: 14px">内存大小</div>
            <div class=" font-bold" style="font-size: 28px">
              {{ datasetInfo.fileSize }}
            </div>
          </div>
          <img src="@/assets/images/ncdx_ico.svg" alt="内存大小" class="w-12 h-12" />
        </div>
        <div
          class="flex items-center justify-between p-5 rounded-lg"
          style="border-radius: 8px;
background: #E3FEFF;"
        >
          <div>
            <div class=" mb-1" style="font-size: 14px">缺失值比例</div>
            <div class=" font-bold" style="font-size: 28px">
              {{ datasetInfo.missingRate }}%
            </div>
          </div>
          <img src="@/assets/images/qszbl_ico.svg" alt="缺失值比例" class="w-12 h-12" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  datasetInfo: {
    type: Object,
    required: true
  }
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
  padding: 0 20px 20px 20px;
}
</style>
