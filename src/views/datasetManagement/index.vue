<template>
  <div class="dataset-management-container">
    <div class="content-wrapper">
      <!-- 标题 -->
      <div class="page-title">数据集列表</div>

      <!-- 上传按钮 -->
      <div class="upload-section">
        <el-button type="primary" @click="handleUpload">
          <el-icon class="mr-1"><Upload /></el-icon>
          上传数据集
        </el-button>
      </div>

      <!-- 数据表格 -->
      <el-table 
        :data="filesList" 
        v-loading="loading" 
        style="width: 100%" 
        class="custom-table" 
        stripe
      >
        <el-table-column type="index" label="" width="50" />
        <el-table-column prop="fileName" label="文件名" min-width="200" show-overflow-tooltip>
          <template #default="{ row }">
            <div class="flex items-center gap-2">
              <svg-icon icon-class="csv-icon" class-name="csv-icon"></svg-icon>
              <span>{{ row.fileName }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="上传时间" width="180" />
        <el-table-column prop="fileSize" label="大小" width="120" />
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleView(row)">
              <svg-icon icon-class="eye-view" ></svg-icon>
              <span>查看</span>
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="queryParams.pageNum"
          v-model:page-size="queryParams.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup name="DatasetManagement">
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { Upload } from '@element-plus/icons-vue';
import { listDatasets } from '@/api/machineLearning';

const router = useRouter();

// 数据列表
const filesList = ref([]);
const loading = ref(false);
const total = ref(0);

// 查询参数
const queryParams = reactive({
  pageNum: 1,
  pageSize: 10
});

// 初始化加载
onMounted(() => {
  loadAllFiles();
});

// 加载所有文件列表
const loadAllFiles = async () => {
  loading.value = true;
  try {
    const res = await listDatasets({
      pageNum: queryParams.pageNum,
      pageSize: queryParams.pageSize
    });

    if (res.code === 200) {
      filesList.value = res.rows.map(item => ({
        ...item,
        fileSize: formatFileSize(item.fileSize || 0)
      })) || [];
      total.value = res.total || 0;
    }
  } catch (error) {
    console.error('Load all files error:', error);
    ElMessage.error('加载文件列表失败');
  } finally {
    loading.value = false;
  }
};

// 分页大小改变
const handleSizeChange = (size) => {
  queryParams.pageSize = size;
  queryParams.pageNum = 1;
  loadAllFiles();
};

// 页码改变
const handlePageChange = (page) => {
  queryParams.pageNum = page;
  loadAllFiles();
};

// 上传按钮点击 - 跳转路由
const handleUpload = () => {
  router.push('/dataAccess');
};

// 查看按钮点击 - 根据参数跳转路由
const handleView = (row) => {
  router.push({
    path: '/dataDetails',
    query: {
      id: row.id
    }
  });
};

// 格式化文件大小
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + sizes[i];
};
</script>

<style scoped lang="scss">
.dataset-management-container {
  padding: 20px;
  min-height: calc(100vh - 100px);
}

.content-wrapper {
  border-radius: 12px;
  border: 1px solid #FFF;
  background: #FAFAFA;
  padding: 20px;
}

.page-title {
  color: #000;
  font-family: "PingFang SC";
  font-size: 16px;
  font-style: normal;
  font-weight: 400;
  line-height: normal;
  margin-bottom: 16px;
}

.upload-section {
  margin-bottom: 20px;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.csv-icon {
  width: 32px;
  height: 32px;
}
</style>
