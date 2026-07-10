<template>
  <div class="data-details-page">
    <!-- 数据详情容器 -->
    <div class="details-container">
      <!-- 标题 -->
      <div class="page-title">
        数据详情 <span v-if="datasetInfo"><{{ datasetInfo.fileName }}></span>
      </div>

      <!-- 数据预览组件 -->
      <div v-if="datasetInfo" class="preview-wrapper">
        <DataPreview
          :file-url="datasetInfo.filePath"
          :max-height="'calc(100vh - 280px)'"
        />
      </div>

      <!-- 加载状态 -->
      <div v-else-if="loading" class="loading-wrapper">
        <el-icon class="is-loading" :size="40">
          <Loading />
        </el-icon>
        <div class="mt-4 text-gray-500">加载中...</div>
      </div>

      <!-- 空状态 -->
      <div v-else class="empty-wrapper">
        <el-empty description="暂无数据" />
      </div>
    </div>

    <!-- 底部操作栏 -->
    <ActionBar>
      <el-button type="primary" @click="handleExplore" v-if="datasetInfo">
        <svg-icon icon-class="compass" class-name="icon-class"></svg-icon>
        开始探查
      </el-button>
    </ActionBar>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { Loading } from "@element-plus/icons-vue";
import { getDatasetInfo, getLatestDataset } from "@/api/machineLearning";
import DataPreview from "@/components/DataPreview/index.vue";
import ActionBar from "@/components/ActionBar/index.vue";

const route = useRoute();
const router = useRouter();

const loading = ref(false);
const datasetInfo = ref(null);

// 初始化加载数据
onMounted(() => {
  console.log("route", route);
  loadDatasetInfo();
});

// 加载数据集信息
const loadDatasetInfo = async () => {
  loading.value = true;
  try {
    const id = route.query.dataId;
    let res;

    // 根据是否有id参数决定调用哪个接口
    if (id) {
      // 有id，调用getDatasetInfo
      res = await getDatasetInfo(id);
    } else {
      // 没有id，调用getLatestDataset
      res = await getLatestDataset();
    }

    if (res.code === 200 && res.data) {
      datasetInfo.value = res.data;
    } else {
      throw new Error(res.msg || "获取数据集信息失败");
    }
  } catch (error) {
    ElMessage.error(error.message || "加载数据失败");
    console.error("Load dataset error:", error);
  } finally {
    loading.value = false;
  }
};

// 跳转到数据探查
const handleExplore = () => {
  if (datasetInfo.value) {
    router.push({
      path: "/dataExploration",
      query: {
        dataId: datasetInfo.value.id,
      },
    });
  }
};
</script>

<style scoped lang="scss">
.data-details-page {
  padding: 20px;
  min-height: calc(100vh - 100px);
  padding-bottom: 88px; // 为底部操作栏留出空间
}

.details-container {
  border-radius: 12px;
  border: 1px solid #fff;
  background: #fafafa;
  padding: 20px;
  min-height: calc(100vh - 200px);
}

.page-title {
  color: #000;
  font-family: "PingFang SC";
  font-size: 16px;
  font-style: normal;
  font-weight: 400;
  line-height: normal;
  margin-bottom: 20px;
}

.preview-wrapper {
  width: 100%;
}

.loading-wrapper,
.empty-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  min-height: 400px;
}

.icon-class {
  margin-right: 8px;
  width: 16px;
  height: 16px;
}
</style>
