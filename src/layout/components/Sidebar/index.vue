<template>
  <div :class="{ 'has-logo': showLogo }" class="sidebar-container">
    <logo v-if="showLogo" :collapse="isCollapse" />
    <el-scrollbar wrap-class="scrollbar-wrapper">
      <step-progress v-if="!isCollapse" />
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapse"
        :background-color="getMenuBackground"
        :text-color="getMenuTextColor"
        :unique-opened="true"
        :active-text-color="theme"
        :collapse-transition="false"
        mode="vertical"
        :class="sideTheme"
      >
        <sidebar-item
          v-for="(route, index) in sidebarRouters"
          :key="route.path + index"
          :item="route"
          :base-path="route.path"
        />
      </el-menu>
    </el-scrollbar>
  </div>
</template>

<script setup>
import Logo from "./Logo";
import SidebarItem from "./SidebarItem";
import StepProgress from "./StepProgress";
import variables from "@/assets/styles/variables.module.scss";
import useAppStore from "@/store/modules/app";
import useSettingsStore from "@/store/modules/settings";
import usePermissionStore from "@/store/modules/permission";

const route = useRoute();
const appStore = useAppStore();
const settingsStore = useSettingsStore();
const permissionStore = usePermissionStore();

const sidebarRouters = computed(() => {
  // 需要隐藏的路由路径
  const hiddenPaths = [
    "datasetManagement",
    "dataAccess",
    "dataDetails",
    "dataExploration",
    "DataPreprocessing",
    "modelTraining",
  ];

  // 过滤掉已在 StepProgress 中显示的路由
  return permissionStore.sidebarRouters.map((route) => {
    // 创建路由的浅拷贝，避免修改原始数据
    const newRoute = { ...route };

    if (newRoute.children && newRoute.children.length > 0) {
      // 如果侧边栏收起，显示所有子路由；否则过滤掉需要隐藏的子路由
      if (isCollapse.value) {
        newRoute.children = [...newRoute.children];
      } else {
        newRoute.children = newRoute.children.filter(
          (child) => !hiddenPaths.includes(child.path),
        );
      }
    }

    return newRoute;
  });
});
const showLogo = computed(() => settingsStore.sidebarLogo);
const sideTheme = computed(() => settingsStore.sideTheme);
const theme = computed(() => settingsStore.theme);
const isCollapse = computed(() => !appStore.sidebar.opened);

// 获取菜单背景色
const getMenuBackground = computed(() => {
  if (settingsStore.isDark) {
    return "var(--sidebar-bg)";
  }
  return sideTheme.value === "theme-dark"
    ? variables.menuBg
    : variables.menuLightBg;
});

// 获取菜单文字颜色
const getMenuTextColor = computed(() => {
  if (settingsStore.isDark) {
    return "var(--sidebar-text)";
  }
  return sideTheme.value === "theme-dark"
    ? variables.menuText
    : variables.menuLightText;
});

const activeMenu = computed(() => {
  const { meta, path } = route;
  if (meta.activeMenu) {
    return meta.activeMenu;
  }
  return path;
});
</script>

<style lang="scss" scoped>
.sidebar-container {
  background: #243965;
  backdrop-filter: blur(8px);

  .scrollbar-wrapper {
    background: transparent;
  }

  :deep(.el-menu) {
    border: none;
    height: 100%;
    width: 100% !important;
    background: transparent !important;
    overflow: hidden;

    // 一级菜单项和子菜单标题
    .el-menu-item,
    .el-sub-menu__title {
      color: rgba(255, 255, 255, 0.85);
      border-radius: 8px;
      margin-bottom: 4px;
      background: transparent !important;
      transition: all 0.3s ease;

      &:hover {
        border-radius: 8px;
        background: #6182ff !important;
      }
    }

    // 一级菜单项激活状态
    .el-menu-item {
      &.is-active {
        border-radius: 8px;
        background: #6182ff !important;
      }
    }

    // 子菜单标题
    .el-sub-menu__title {
      background: transparent !important;

      &:hover {
        border-radius: 8px;
        background: #6182ff !important;
      }
    }

    // 二级菜单样式
    .el-menu--inline {
      background: transparent !important;

      .el-menu-item {
        color: rgba(255, 255, 255, 0.85);
        border-radius: 8px;
        margin-bottom: 4px;
        background: transparent !important;
        transition: all 0.3s ease;

        &.is-active {
          border-radius: 8px;
          background: #6182ff !important;
        }

        &:hover {
          border-radius: 8px;
          background: #6182ff !important;
        }
      }

      // 二级子菜单标题
      .el-sub-menu__title {
        color: rgba(255, 255, 255, 0.85);
        background: transparent !important;
        transition: all 0.3s ease;

        &:hover {
          border-radius: 8px;
          background: #6182ff !important;
        }
      }

      // 三级菜单样式
      .el-menu--inline {
        background: transparent !important;

        .el-menu-item {
          color: rgba(255, 255, 255, 0.85);
          background: transparent !important;
          border-radius: 8px;
          margin-bottom: 4px;
          transition: all 0.3s ease;

          &.is-active {
            border-radius: 8px;
            background: #6182ff !important;
          }

          &:hover {
            border-radius: 8px;
            background: #6182ff !important;
          }
        }

        // 三级子菜单标题
        .el-sub-menu__title {
          color: rgba(255, 255, 255, 0.85);
          background: transparent !important;
          transition: all 0.3s ease;

          &:hover {
            border-radius: 8px;
            background: #6182ff !important;
          }
        }
      }
    }
  }
}
</style>
