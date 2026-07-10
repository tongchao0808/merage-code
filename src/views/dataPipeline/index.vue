<template>
  <div class="p-5 h-[calc(100vh-88px)] pb-[20px] overflow-auto">
    <div v-if="currentStep === 0" class="exploration-entry">
      <div class="mb-5 flex items-center justify-between">
        <div>
          <div class="text-[16px] font-semibold mb-2">数据集列表</div>
          <p class="text-[12px]" style="color: rgba(0, 0, 0, 0.5)">
            管理并操作您的所有数据集，进入数据流水线各个环节
          </p>
        </div>
        <el-button type="primary" @click="goToStep(1)">
          <el-icon class="mr-1"><Upload /></el-icon>
          上传数据
        </el-button>
      </div>

      <el-table
        :data="datasetList"
        v-loading="datasetLoading"
        style="width: 100%"
        class="custom-table"
        stripe
      >
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column
          prop="fileName"
          label="文件名"
          min-width="200"
          show-overflow-tooltip
        >
          <template #default="{ row }">
            <div class="flex items-center gap-2">
              <svg-icon icon-class="csv-icon" class-name="csv-icon"></svg-icon>
              <span>{{ row.fileName }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="上传时间" width="180" />
        <el-table-column prop="fileSize" label="大小" width="120" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handlePreviewDataset(row)">
              <svg-icon icon-class="eye-view" class="mr-1"></svg-icon> 预览
            </el-button>
            <el-button link type="primary" @click="goToStep(3, row)">
              探查
            </el-button>
            <el-button link type="primary" @click="goToStep(4, row)">
              预处理
            </el-button>
            <el-button link type="primary" @click="goToStep(5, row)">
              训练
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="flex justify-end mt-4">
        <el-pagination
          v-model:current-page="datasetQuery.pageNum"
          v-model:page-size="datasetQuery.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="datasetTotal"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadDatasetList"
          @current-change="loadDatasetList"
        />
      </div>
    </div>

    <div v-else class="workflow-container">
      <div
        class="p-5 flex items-center h-90px"
        style="background: rgb(250, 250, 250); backdrop-filter: blur(8px)"
      >
        <el-steps
          :active="currentStep - 1"
          finish-status="success"
          class="flex-1"
          align-center
        >
          <el-step title="数据接入" />
          <el-step title="数据详情" />
          <el-step title="数据探查" />
          <el-step title="数据预处理" />
          <el-step title="模型训练" />
        </el-steps>
      </div>

      <div class="step-content bg-white min-h-[500px]">
        <DataAccess v-if="currentStep === 1" :key="currentDataId || 'new'" />
        <DataDetails v-if="currentStep === 2" :key="currentDataId || 'new'" />
        <DataExploration v-if="currentStep === 3" :key="currentDataId || 'new'" />
        <DataPreprocessing v-if="currentStep === 4" :key="currentDataId || 'new'" />
        <ModelTraining v-if="currentStep === 5" :key="currentDataId || 'new'" />
      </div>
    </div>
    <el-dialog
      v-model="previewDialogVisible"
      title="数据预览"
      width="85%"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <DataPreview
        v-if="previewDialogVisible"
        :file-url="previewFileUrl"
        :limit="0"
        :max-height="600"
      />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { listDatasets } from "@/api/machineLearning";
import { formatFileSize } from "@/utils/index";
import { Upload } from "@element-plus/icons-vue";

// 引入五个原始组件
import DataAccess from "@/views/dataAccess/index.vue";
import DataDetails from "@/views/dataDetails/index.vue";
import DataExploration from "@/views/dataExploration/index.vue";
import DataPreprocessing from "@/views/dataPreprocessing/index.vue";
import ModelTraining from "@/views/modelTraining/index.vue";
import DataPreview from "@/components/DataPreview/index.vue";
const router = useRouter();
const route = useRoute();

// 状态管理
const currentStep = ref(0); // 0: 列表, 1-5: 对应步骤
const currentDataId = ref(null);
// === 新增：预览对话框相关的状态 ===
const previewDialogVisible = ref(false);
const previewFileUrl = ref("");

// === 新增：预览数据集的方法 ===
const handlePreviewDataset = (row) => {
  previewFileUrl.value = row.filePath;
  previewDialogVisible.value = true;
};
// 列表查询相关
const datasetList = ref([]);
const datasetLoading = ref(false);
const datasetTotal = ref(0);
const datasetQuery = reactive({
  pageNum: 1,
  pageSize: 10,
});

// 初始化时判断URL参数，如果存在step则直接进入步骤
onMounted(() => {});

// 加载列表数据
const loadDatasetList = async () => {
  datasetLoading.value = true;
  try {
    const res = await listDatasets({
      pageNum: datasetQuery.pageNum,
      pageSize: datasetQuery.pageSize,
    });
    if (res.code === 200) {
      datasetList.value =
        res.rows.map((item) => ({
          ...item,
          fileSize: formatFileSize(item.fileSize || 0),
        })) || [];
      datasetTotal.value = res.total || 0;
    }
  } catch (error) {
    console.error("获取列表失败:", error);
  } finally {
    datasetLoading.value = false;
  }
};
watch(
  () => route.query,
  (newQuery) => {
    const step = newQuery.step ? parseInt(newQuery.step) : 0;
    currentStep.value = step;
    currentDataId.value = newQuery.dataId || null;

    // 只有在第0步时才去加载列表（加入 loading 判断防抖）
    if (step === 0 && !datasetLoading.value) {
      loadDatasetList();
    }
  },
  { immediate: true, deep: true },
);
// 页面跳转/切换
const goToStep = (step, row = null) => {
  currentStep.value = step;
  const query = { step };

  if (row) {
    currentDataId.value = row.id;
    query.dataId = row.id;
    // 为特定步骤追加特定标识，方便子组件识别直接跳过自身的列表（直接展示结果）
    if (step === 3) query.autoExplore = "1";
    if (step === 4) query.autoPreprocess = "1";
  }

  // 更新URL（不刷新页面，但在子组件挂载时可以读取 query）
  router.replace({ path: route.path, query });
};

// 返回列表
const backToList = () => {
  currentStep.value = 0;
  currentDataId.value = null;
  router.replace({ path: route.path });
  loadDatasetList();
};
</script>

<style scoped lang="scss">
.exploration-entry {
  border-radius: 12px;
  border: 1px solid #fff;
  background: #fafafa;
  backdrop-filter: blur(8px);
  padding: 24px;
  min-height: 500px;
  display: flex;
  flex-direction: column;
}
.csv-icon {
  width: 24px;
  height: 24px;
}
</style>
