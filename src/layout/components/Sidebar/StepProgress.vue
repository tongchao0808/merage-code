<template>
  <div class="menu-container">
    <div class="menu-group">
      
      <div class="menu-title" :class="{ 'active-parent': isStepActive('/datasetManagement') }">
        <div class="title-left" @click="handleStepClick('/datasetManagement')">

          <svg-icon class-name="menu-icon" icon-class="database"  />
          <span>数据集管理</span>
        </div>
        
        <div class="arrow-wrapper" @click.stop="toggleExpand">
          <div class="arrow" :class="{ 'expanded': isExpanded }"></div>
        </div>
      </div>

      <div class="sub-steps" v-show="isExpanded">
        <div 
          v-for="(step, index) in steps" 
          :key="index"
          class="step-item"
          :class="{ 'active': isStepActive(step.path) }"
          @click="handleStepClick(step.path)"
        >
          <div class="step-icon-wrapper">
            <div 
              class="step-number" 
              :class="{ 'completed': activeIndex > index, 'active': isStepActive(step.path) }"
            >
              <span v-if="activeIndex > index">✓</span>
              <span v-else>{{ index + 1 }}</span>
            </div>
            <div v-if="index < steps.length - 1" class="step-line"></div>
          </div>
          <div class="step-label">{{ step.label }}</div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

// 控制展开/收起的状态，默认展开
const isExpanded = ref(true)

// 子步骤列表
const steps = [
  { label: '数据上传', path: '/dataAccess' }, 
  { label: '数据详情', path: '/dataDetails' },
  { label: '数据探查', path: '/dataExploration' },
  { label: '数据预处理', path: '/dataPreprocessing' },
  { label: '模型训练', path: '/modelTraining' }
]

// 切换展开/收起
const toggleExpand = () => {
  isExpanded.value = !isExpanded.value
}

// 判断当前路由是否匹配
const isStepActive = (path) => {
  return route.path === path
}

// 计算当前激活的步骤索引（用于判断哪些步骤需要显示打勾图标）
const activeIndex = computed(() => {
  return steps.findIndex(step => step.path === route.path)
})

// 路由跳转
const handleStepClick = (path) => {
  router.push(path)
}
</script>

<style lang="scss" scoped>
.menu-container {
  padding: 16px 0;
  color: rgba(255, 255, 255, 0.8);
}

/* 父级菜单行外层容器 */
.menu-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s;

  /* 如果需要，当处于 /datasetManagement 页面时给父菜单一点高亮提示 */
  &.active-parent {
    background: var(--2-, #6182FF);
    color: #FFF;
    border-radius: 8px;
    
    /* 激活状态下，让右侧的箭头默认也变白更清晰 */
    .arrow {
      border-color: #FFF;
    }
  }
}

/* 左侧标题区域（控制路由跳转） */
.title-left {
  display: flex;
  align-items: center;
//   gap: 10px;
  padding: 12px 16px;
  cursor: pointer;
  flex: 1; /* 占据左侧全部剩余空间 */
  transition: color 0.3s;

  &:hover {
    color: #FFF;
  }

  .menu-icon {
    width: 14px;
    height: 14px;
  }
}

/* 右侧箭头触控区域（扩大点击热区，提升体验） */
.arrow-wrapper {
  padding: 12px 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover .arrow {
    border-color: #FFF; /* 鼠标悬停时箭头变亮 */
  }
}

/* 箭头本体样式 */
.arrow {
  width: 8px;
  height: 8px;
  border-right: 1.5px solid rgba(255, 255, 255, 0.8);
  border-bottom: 1.5px solid rgba(255, 255, 255, 0.8);
  transform: rotate(45deg); /* 默认向下 */
  transition: all 0.3s;
  margin-right: 4px;

  &.expanded {
    transform: rotate(-135deg); /* 展开时向上 */
  }
}

/* 子步骤容器 */
.sub-steps {
  padding-top: 8px;
  padding-bottom: 16px;
}

/* 单个步骤条目 */
.step-item {
  display: flex;
  align-items: center;
  padding: 10px 16px 10px 22px;
  cursor: pointer;
  position: relative;
  transition: all 0.3s;
  border-radius: 8px;
  margin: 2px 12px;

  &:hover {
    .step-label {
      color: #FFF;
    }
  }

  /* 激活状态：蓝色背景胶囊 */
  &.active {
    background: #5B7BFC; 
    
    .step-label {
      color: #FFF;
      font-weight: 500;
    }
    .step-number {
      color: #5B7BFC;
      background: #FFF;
      border-color: #FFF;
    }
  }
}

/* 步骤数字/图标包装器 */
.step-icon-wrapper {
  position: relative;
  display: flex;
  justify-content: center;
  width: 18px;
  margin-right: 12px;
}

/* 步骤圆圈 */
.step-number {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.6);
  color: rgba(255, 255, 255, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  z-index: 2; 
  background: transparent;

  /* 已完成的打勾样式 */
  &.completed {
    background: #FFF;
    color: #5B7BFC;
    border-color: #FFF;
    font-weight: bold;
  }
}

/* 步骤文字 */
.step-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
  transition: all 0.3s;
}

/* 连接线 */
.step-line {
  position: absolute;
  left: 50%;
  top: 18px;
  transform: translateX(-50%);
  width: 1px;
  height: 24px; 
  background-color: rgba(255, 255, 255, 0.3);
  z-index: 1;
}
</style>