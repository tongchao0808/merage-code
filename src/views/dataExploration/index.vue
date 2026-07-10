<template>
  <div class="p-5 h-[calc(100vh-288px)] pb-[20px] overflow-auto">
    <!-- 页面头部 -->
    <div
      class="mb-5 flex items-center justify-between"
      style="
        border-radius: 12px;
        border: 1px solid #fff;
        background: #fafafa;
        backdrop-filter: blur(8px);
        padding: 16px 20px;
      "
    >
      <div>
        <div class="text-[16px] font-semibold mb-2">数据探查</div>
        <p class="text-[12px]" style="color: rgba(0, 0, 0, 0.5)">
          深入分析数据特征和变量关系
        </p>
      </div>
      <div class="flex gap-3">
        <!-- <el-button v-if="!explored" @click="handleSkipEDA"> 跳过EDA </el-button> -->
        <el-button
          :disabled="!explored"
          type="primary"
          @click="handleExportReport"
        >
          <img
            src="@/assets/images/dataExploration-btn-icon2.svg"
            alt=""
            class="w-4 h-4 mr-1"
          />
          生成EDA报告
        </el-button>
        <!-- <el-button
          :disabled="explored"
          type="primary"
          @click="handleExplore"
          :loading="loading"
        >
          <img
            src="@/assets/images/dataExploration-btn-con.svg"
            alt=""
            class="w-4 h-4 mr-1"
          />
          开始探查
        </el-button> -->
      </div>
    </div>

    <!-- 数据探查入口 - 数据集列表 -->
    <div class="mb-5 exploration-entry !hidden">
      <div class="mb-4" style="font-size: 16px">数据集列表</div>

      <!-- 数据表格 -->
      <el-table
        :data="datasetList"
        v-loading="datasetLoading"
        style="width: 100%"
        class="custom-table"
        stripe
      >
        <el-table-column type="index" label="" width="50" />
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
        <el-table-column prop="fileLine" label="行数" width="100" />
        <el-table-column prop="fileRow" label="列数" width="100" />
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button link type="primary" @click="handlePreviewDataset(row)">
              <svg-icon icon-class="eye-view"></svg-icon>
              <span>预览</span>
            </el-button>
            <el-button link type="primary" @click="handleExploreDataset(row)">
              <svg
                class="mr-1"
                width="13"
                height="13"
                viewBox="0 0 13 13"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M0.5 6.5C0.5 7.28793 0.655195 8.06815 0.956723 8.7961C1.25825 9.52405 1.70021 10.1855 2.25736 10.7426C2.81451 11.2998 3.47595 11.7417 4.2039 12.0433C4.93185 12.3448 5.71207 12.5 6.5 12.5M0.5 6.5C0.5 5.71207 0.655195 4.93185 0.956723 4.2039C1.25825 3.47595 1.70021 2.81451 2.25736 2.25736C2.81451 1.70021 3.47595 1.25825 4.2039 0.956723C4.93185 0.655195 5.71207 0.5 6.5 0.5M0.5 6.5H1.83333M6.5 12.5C7.28793 12.5 8.06815 12.3448 8.7961 12.0433C9.52405 11.7417 10.1855 11.2998 10.7426 10.7426C11.2998 10.1855 11.7417 9.52405 12.0433 8.7961C12.3448 8.06815 12.5 7.28793 12.5 6.5M6.5 12.5V11.1667M12.5 6.5C12.5 5.71207 12.3448 4.93185 12.0433 4.2039C11.7417 3.47595 11.2998 2.81451 10.7426 2.25736C10.1855 1.70021 9.52405 1.25825 8.7961 0.956723C8.06815 0.655195 7.28793 0.5 6.5 0.5M12.5 6.5H11.1667M6.5 0.5V1.83333M3.83333 9.16667L5.16667 5.16667L9.16667 3.83333L7.83333 7.83333L3.83333 9.16667Z"
                  stroke="currentColor"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              <span>数据探查</span>
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="datasetQuery.pageNum"
          v-model:page-size="datasetQuery.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="datasetTotal"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleDatasetSizeChange"
          @current-change="handleDatasetPageChange"
        />
      </div>
    </div>

    <!-- 探查结果 -->
    <div class="flex flex-col gap-5">
      <!-- 数据集信息概览 -->
      <DatasetOverview :dataset-info="datasetInfo" />

      <!-- 数据预览 -->
      <DataPreviewCard
        :file-url="currentPreviewUrl"
        v-model:collapsed="previewCollapsed"
      />

      <div class="flex gap-5">
        <!-- 右侧：数据可视化分析 -->
        <div class="flex-1">
          <div class="custom-card h-full">
            <div class="card-header flex justify-between items-center">
              <span class="">数据可视化分析</span>
              <div class="flex gap-2 tab-item-wrap">
                <div
                  v-for="tab in tabs"
                  :key="tab.name"
                  @click="handleTabChange(tab.name)"
                  :class="['tab-item', { active: activeTab === tab.name }]"
                >
                  {{ tab.label }}
                </div>
              </div>
            </div>
            <div class="card-body">
              <!-- 图表控制面板 -->
              <div class="flex items-center mb-5 gap-4">
                <template v-if="activeTab === 'distribution'">
                  <div class="flex items-center gap-2">
                    <label class="text-sm whitespace-nowrap">X轴特征:</label>
                    <el-select
                      v-model="chartConfig.xAxis"
                      placeholder="选择特征"
                      class="custom-select"
                      style="min-width: 200px"
                      popper-class="custom-select-dropdown"
                    >
                      <el-option
                        v-for="option in chartConfigOptions"
                        :key="option.value"
                        :label="option.label"
                        :value="option.value"
                      />
                    </el-select>
                  </div>
                </template>
                <template v-else-if="activeTab === 'pie'">
                  <div class="flex items-center gap-2">
                    <label class="text-sm whitespace-nowrap">分类特征:</label>
                    <el-select
                      v-model="chartConfig.xAxis"
                      placeholder="选择特征"
                      class="custom-select"
                      style="min-width: 200px"
                      popper-class="custom-select-dropdown"
                    >
                      <el-option
                        v-for="option in chartConfigOptions"
                        :key="option.value"
                        :label="option.label"
                        :value="option.value"
                      />
                    </el-select>
                  </div>
                </template>
                <template v-else-if="activeTab === 'boxplot'">
                  <div class="flex items-center gap-2">
                    <label class="text-sm whitespace-nowrap">Y轴特征:</label>
                    <el-select
                      v-model="chartConfig.yAxis"
                      placeholder="Y轴特征"
                      class="custom-select"
                      style="min-width: 200px"
                      popper-class="custom-select-dropdown"
                    >
                      <el-option
                        v-for="option in chartConfigOptions"
                        :key="option.value"
                        :label="option.label"
                        :value="option.value"
                      />
                    </el-select>
                  </div>
                </template>
                <template v-else-if="activeTab === 'scatter'">
                  <div class="flex items-center gap-2">
                    <label class="text-sm whitespace-nowrap">X轴特征:</label>
                    <el-select
                      v-model="chartConfig.xAxis"
                      placeholder="X轴特征"
                      class="custom-select"
                      style="min-width: 200px"
                      popper-class="custom-select-dropdown"
                    >
                      <el-option
                        v-for="option in chartConfigOptions"
                        :key="option.value"
                        :label="option.label"
                        :value="option.value"
                      />
                    </el-select>
                  </div>
                  <div class="flex items-center gap-2">
                    <label class="text-sm whitespace-nowrap">Y轴特征:</label>
                    <el-select
                      v-model="chartConfig.yAxis"
                      placeholder="Y轴特征"
                      class="custom-select"
                      style="min-width: 200px"
                      popper-class="custom-select-dropdown"
                    >
                      <el-option
                        v-for="option in chartConfigOptions"
                        :key="option.value"
                        :label="option.label"
                        :value="option.value"
                      />
                    </el-select>
                  </div>
                </template>
              </div>

              <!-- 图表内容 -->
              <div
                v-show="activeTab === 'distribution'"
                ref="distributionChartRef"
                class="w-full h-[400px]"
              ></div>
              <div
                v-show="activeTab === 'pie'"
                ref="pieChartRef"
                class="w-full h-[400px]"
              ></div>
              <div
                v-show="activeTab === 'boxplot'"
                ref="boxplotChartRef"
                class="w-full h-[400px]"
              ></div>
              <div
                v-show="activeTab === 'scatter'"
                ref="scatterChartRef"
                class="w-full h-[400px]"
              ></div>
              <div
                v-show="activeTab === 'parallel'"
                ref="parallelChartRef"
                class="w-full h-[400px]"
              ></div>
            </div>
          </div>
        </div>
        <!-- 左侧：数据基本诊断 -->
        <div class="w-[280px]">
          <DataDiagnosis
            :missing-rate="parseFloat(datasetInfo.missingRate)"
            :outlier-statistics="datasetInfo.outlierStatistics"
            :distribution-info="datasetInfo.distributionInfo"
          />
        </div>
      </div>

      <!-- 特征详细分析和缺失值分析 -->
      <div class="grid grid-cols-2 gap-5">
        <FeatureAnalysis
          :feature-options="featureOptions"
          :eda-data="edaData"
        />
        <MissingValueAnalysis :eda-data="edaData" />
      </div>

      <!-- 相关性矩阵（热力图）单独一排 -->
      <CorrelationHeatmap
        :eda-data="edaData"
        v-model:selected-fields="selectedHeatmapFields"
        v-model:search-query="fieldSearchQuery"
        :available-fields="availableFields"
      />
    </div>

    <!-- 底部操作栏 -->
    <ActionBar>
      <!-- <el-button v-if="explored" @click="explored = false">
        <el-icon><ArrowLeft /></el-icon>
        返回列表
      </el-button> -->
      <el-button type="primary" @click="handleNextStep">
        <svg-icon
          icon-class="file-analytics"
          class-name="icon-class"
        ></svg-icon>
        下一步，数据预处理
      </el-button>
    </ActionBar>

    <!-- 预览数据对话框 -->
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

<script setup name="DataExploration">
import { ref, reactive, onMounted, watch, nextTick, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import { downloadGet } from "@/utils/request";

import { getProbeEDA, listDatasets } from "@/api/machineLearning";
import DatasetOverview from "./components/DatasetOverview.vue";
import DataPreviewCard from "./components/DataPreviewCard.vue";
import DataDiagnosis from "./components/DataDiagnosis.vue";
import FeatureAnalysis from "./components/FeatureAnalysis.vue";
import MissingValueAnalysis from "./components/MissingValueAnalysis.vue";
import CorrelationHeatmap from "./components/CorrelationHeatmap.vue";
import ActionBar from "@/components/ActionBar/index.vue";
import DataPreview from "@/components/DataPreview/index.vue";
import { initCharts, updateCharts, resizeCharts } from "./utils/chartUtils";
import { formatFileSize } from "@/utils/index";

const route = useRoute();
const router = useRouter();
// 是否已探查
const explored = ref(false);
const loading = ref(false);
const edaData = ref(null);
const previewCollapsed = ref(false);
const currentPreviewUrl = ref("");

// 数据集列表相关
const datasetList = ref([]);
const datasetLoading = ref(false);
const datasetTotal = ref(0);
const datasetQuery = reactive({
  pageNum: 1,
  pageSize: 10,
});

// 预览对话框
const previewDialogVisible = ref(false);
const previewFileUrl = ref("");

// 数据集信息
const datasetInfo = reactive({
  samples: "",
  features: 0,
  fileSize: "",
  missingRate: "",
  outlierStatistics: {},
  distributionInfo: {},
});

// 图表配置
const chartConfig = reactive({
  xAxis: "age",
  yAxis: "income",
  colorBy: "gender",
});

// 当前激活的标签页
const activeTab = ref("distribution");

// 标签页配置
const tabs = [
  { name: "distribution", label: "分布图" },
  { name: "boxplot", label: "箱线图" },
  { name: "scatter", label: "散点图" },
  { name: "pie", label: "饼图" },
  { name: "parallel", label: "平行坐标图" },
];

// 图表引用
const distributionChartRef = ref(null);
const boxplotChartRef = ref(null);
const scatterChartRef = ref(null);
const parallelChartRef = ref(null);
const pieChartRef = ref(null);

// 图表实例
let charts = {};

// 热力图字段选择
const selectedHeatmapFields = ref([]);
const fieldSearchQuery = ref("");

// 可用字段列表
const availableFields = computed(() => {
  if (!edaData.value || !edaData.value.columns) return [];

  return edaData.value.columns
    .filter((col) => col.mean !== null && col.mean !== undefined)
    .map((col) => ({
      label: col.name,
      value: col.name,
    }));
});

// 图表配置选项
const chartConfigOptions = computed(() => {
  if (!edaData.value || !edaData.value.plots) return [];

  const plots = edaData.value.plots;

  if (activeTab.value === "distribution") {
    return Object.entries(plots)
      .filter(([key, value]) => value.type === "histogram")
      .map(([key]) => ({ label: key, value: key }));
  } else if (activeTab.value === "pie") {
    return Object.entries(plots)
      .filter(([key, value]) => value.type === "pie")
      .map(([key]) => ({ label: key, value: key }));
  } else if (activeTab.value === "scatter" || activeTab.value === "boxplot") {
    if (!edaData.value.summary) return [];
    return Object.entries(edaData.value.summary)
      .filter(([key, value]) => value.mean !== null && value.mean !== undefined)
      .map(([key]) => ({ label: key, value: key }));
  } else if (activeTab.value === "parallel") {
    if (!edaData.value.summary) return [];
    return Object.entries(edaData.value.summary)
      .filter(([key, value]) => value.mean !== null && value.mean !== undefined)
      .map(([key]) => ({ label: key, value: key }));
  }

  return Object.keys(plots).map((key) => ({ label: key, value: key }));
});

// 特征选择选项
const featureOptions = computed(() => {
  if (!edaData.value || !edaData.value.columns) return [];

  return edaData.value.columns
    .filter((col) => col.mean !== null && col.mean !== undefined)
    .map((col) => ({ label: col.name, value: col.name }));
});

// 初始化选中的热力图字段
watch(
  () => edaData.value,
  (newData) => {
    if (newData && newData.columns) {
      const numericFields = newData.columns
        .filter((col) => col.mean !== null && col.mean !== undefined)
        .map((col) => col.name)
        .slice(0, 5);
      selectedHeatmapFields.value = numericFields;

      if (newData.plots) {
        const histogramFields = Object.entries(newData.plots)
          .filter(([key, value]) => value.type === "histogram")
          .map(([key]) => key);

        if (histogramFields.length >= 2) {
          chartConfig.xAxis = histogramFields[0];
          chartConfig.yAxis = histogramFields[1];
          chartConfig.colorBy = histogramFields[0];
        }
      }

      if (numericFields.length > 0) {
        selectedHeatmapFields.value = numericFields;
      }
    }
  },
);

// 开始探查
const handleExplore = async () => {
  loading.value = true;
  try {
    // 检查是否有路由参数 dataId
    const params = {};
    if (route.query.dataId) {
      params.dataId = route.query.dataId;
    }

    const response = await getProbeEDA(params);

    if (response.code === 200 && response.data) {
      edaData.value = response.data;
      explored.value = true;

      updateDatasetInfo();
      updatePreviewData();

      nextTick(() => {
        initializeCharts();
      });

      ElMessage.success("数据探查完成");
    } else {
      ElMessage.error(response.msg || "数据探查失败");
    }
  } catch (error) {
    console.error("数据探查失败:", error);
    ElMessage.error("数据探查失败，请稍后重试");
  } finally {
    loading.value = false;
  }
};

// 初始化图表
const initializeCharts = () => {
  charts = initCharts(
    {
      distributionChartRef: distributionChartRef.value,
      pieChartRef: pieChartRef.value,
      boxplotChartRef: boxplotChartRef.value,
      scatterChartRef: scatterChartRef.value,
      parallelChartRef: parallelChartRef.value,
    },
    edaData.value,
    chartConfig.xAxis,
    chartConfig.yAxis,
  );
};

// 更新数据集信息
const updateDatasetInfo = () => {
  if (!edaData.value) return;

  const data = edaData.value;
  datasetInfo.samples = data.sample_number?.toLocaleString() || "0";
  datasetInfo.features = data.feature_count || 0;

  const missingValues = data.missing_values || {};
  const totalCells = data.sample_number * data.feature_count;
  const missingCells = Object.values(missingValues).reduce(
    (sum, val) => sum + val,
    0,
  );
  const missingRate =
    totalCells > 0 ? ((missingCells / totalCells) * 100).toFixed(1) : "0.0";
  datasetInfo.missingRate = `${missingRate}`;
  datasetInfo.fileSize = formatFileSize(data.fileSize);

  // 新增：异常值统计
  datasetInfo.outlierStatistics = data.outlier_statistics || {};

  // 新增：分布信息
  datasetInfo.distributionInfo = data.distribution_info || {};
};

// 更新预览数据
const updatePreviewData = () => {
  if (!edaData.value) return;

  if (
    edaData.value.minio_upload_info &&
    edaData.value.minio_upload_info.original_file_path
  ) {
    currentPreviewUrl.value =
      edaData.value.minio_upload_info.original_file_path;
  }
};

// 导出报告
const handleExportReport = () => {
  if (!edaData.value || !edaData.value.minio_upload_info) {
    ElMessage.warning("暂无可下载的报告");
    return;
  }

  const minioUrl = edaData.value.minio_upload_info.minio_url;
  if (minioUrl) {
    // 从 URL 中提取文件名
    const urlParts = minioUrl.split("/");
    const filename = urlParts[urlParts.length - 1];

    downloadGet(minioUrl, filename);
  } else {
    ElMessage.warning("报告地址不存在");
  }
};

// 跳过EDA
const handleSkipEDA = () => {
  ElMessage.info("已跳过EDA探查");
};

// 标签页切换
const handleTabChange = (tabName) => {
  activeTab.value = tabName;
  nextTick(() => {
    const options = chartConfigOptions.value;
    if (options.length > 0) {
      const currentXValid = options.some(
        (opt) => opt.value === chartConfig.xAxis,
      );
      const currentYValid = options.some(
        (opt) => opt.value === chartConfig.yAxis,
      );

      if (!currentXValid && options.length > 0) {
        chartConfig.xAxis = options[0].value;
      }
      if (!currentYValid && options.length > 1) {
        chartConfig.yAxis = options[1].value;
      }
    }

    updateCharts(
      charts,
      tabName,
      edaData.value,
      chartConfig.xAxis,
      chartConfig.yAxis,
    );
    charts[tabName]?.resize();
  });
};

// 监听图表配置变化
watch(
  () => [chartConfig.xAxis, chartConfig.yAxis, chartConfig.colorBy],
  () => {
    updateCharts(
      charts,
      activeTab.value,
      edaData.value,
      chartConfig.xAxis,
      chartConfig.yAxis,
    );
  },
  { deep: true },
);

// 加载数据集列表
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
    console.error("Load dataset list error:", error);
    ElMessage.error("加载数据集列表失败");
  } finally {
    datasetLoading.value = false;
  }
};

// 分页大小改变
const handleDatasetSizeChange = (size) => {
  datasetQuery.pageSize = size;
  datasetQuery.pageNum = 1;
  loadDatasetList();
};

// 页码改变
const handleDatasetPageChange = (page) => {
  datasetQuery.pageNum = page;
  loadDatasetList();
};

// 预览数据集
const handlePreviewDataset = (row) => {
  previewFileUrl.value = row.filePath;
  previewDialogVisible.value = true;
};

// 探查数据集
const handleExploreDataset = async (row) => {
  console.log("row", row);
  loading.value = true;
  try {
    const params = {
      dataId: row.id,
    };

    const response = await getProbeEDA(params);

    if (response.code === 200 && response.data) {
      edaData.value = response.data;
      explored.value = true;

      updateDatasetInfo();
      updatePreviewData();

      nextTick(() => {
        initializeCharts();
      });

      ElMessage.success("数据探查完成");
    } else {
      ElMessage.error(response.msg || "数据探查失败");
    }
  } catch (error) {
    console.error("数据探查失败:", error);
    ElMessage.error("数据探查失败，请稍后重试");
  } finally {
    loading.value = false;
  }
};

// 下一步：跳转到数据预处理
// 下一步：跳转到数据流水线的下一步（数据预处理）
const handleNextStep = async () => {
  // 获取当前的数据 ID
  const dataId = route.query.dataId;

  // 如果已经探查过，直接跳转到数据流水线的第 4 步（数据预处理）
  if (explored.value && edaData.value) {
    router.replace({
      path: "/dataPipeline",
      query: {
        step: 4,
        dataId: dataId,
        autoPreprocess: "1", // 传给预处理组件的自动触发标识
        _t: Date.now(),
      },
    });
    return;
  }

  // 如果未探查，弹出确认框
  try {
    await ElMessageBox.confirm(
      "确定要跳过EDA步骤吗？将跳过数据探查步骤。",
      "确认跳过",
      {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      },
    );

    // 用户确认后，先调用 getProbeEDA 静默探查，再进行流水线跳转
    loading.value = true;
    try {
      const params = {};
      if (dataId) {
        params.dataId = dataId;
      }

      const response = await getProbeEDA(params);

      if (response.code === 200) {
        router.replace({
          path: "/dataPipeline",
          query: {
            step: 4,
            dataId: dataId,
            autoPreprocess: "1",
            _t: Date.now(),
          },
        });
      } else {
        ElMessage.error(response.msg || "跳过数据探查失败");
      }
    } catch (error) {
      console.error("数据探查失败:", error);
      ElMessage.error("跳过数据探查失败，请稍后重试");
    } finally {
      loading.value = false;
    }
  } catch (error) {
    // 用户取消操作
    if (error !== "cancel") {
      console.error("操作失败:", error);
    }
  }
};

// 窗口大小变化时重新调整图表
onMounted(() => {
  // === 新增：监听父组件透传来的快速跳转参数 ===

  if (route.query.autoExplore && route.query.dataId) {
    // 强制触发开始探查
    handleExploreDataset({ id: route.query.dataId });
  } else {
    // 原有的逻辑：如果没带参数，正常加载列表
    loadDatasetList();
  }

  window.addEventListener("resize", () => {
    resizeCharts(charts);
  });
});
</script>

<style scoped lang="scss">
.icon-class {
  margin-right: 8px;
  width: 16px;
  height: 16px;
}

.csv-icon {
  width: 32px;
  height: 32px;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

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

.custom-card {
  border-radius: 12px;
  border: 1px solid #fff;
  background: #fafafa;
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

.tab-item-wrap {
  background: #eef1f6;
  border-radius: 4px;

  .tab-item {
    padding: 8px 20px;
    border-radius: 4px;
    color: rgba(0, 0, 0, 0.88);
    cursor: pointer;
    transition: all 0.3s;
    user-select: none;
  }

  .tab-item:hover {
    color: #4d6de4;
  }

  .tab-item.active {
    color: #4d6de4;
    background: #fff;
    box-shadow:
      0 2px 4px 0 rgba(0, 0, 0, 0.02),
      0 1px 6px 0 rgba(0, 0, 0, 0.02),
      0 1px 2px 0 rgba(0, 0, 0, 0.03);
  }
}
</style>
