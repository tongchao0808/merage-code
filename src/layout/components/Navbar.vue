<template>
    <!-- border-bottom: 1px solid var(---1, rgba(5, 5, 5, 0.06)); -->
<!-- background: #F5F5F5; -->
  <div class="h-[50px] bg-[#F5F5F5] border-b border-solid border-[rgba(5,5,5,0.06)]  overflow-hidden relative   flex items-center px-0" :class="'nav' + settingsStore.navType">
    <hamburger 
      id="hamburger-container" 
      :is-active="appStore.sidebar.opened" 
      class="h-full flex items-center justify-center cursor-pointer transition-colors px-4 " 
      @toggleClick="toggleSideBar" 
    />
    <!-- <breadcrumb v-if="settingsStore.navType == 1" id="breadcrumb-container" class="flex-shrink-0" /> -->
    <top-nav v-if="settingsStore.navType == 2" id="topmenu-container" class="absolute left-[50px]" />
    <template v-if="settingsStore.navType == 3">
      <logo v-show="settingsStore.sidebarLogo" :collapse="false" class="flex-shrink-0"></logo>
      <top-bar id="topbar-container" class="flex-1 min-w-0 flex items-center overflow-hidden ml-4" />
    </template>

    <div class="h-full flex items-center ml-auto pr-4">
      <template v-if="appStore.device !== 'mobile'">
        <!-- <header-search id="header-search" class="h-full flex items-center px-2 cursor-pointer transition-colors hover:bg-black/[0.025]" /> -->

        <!-- <el-tooltip content="源码地址" effect="dark" placement="bottom">
          <ruo-yi-git id="ruoyi-git" class="h-full flex items-center px-2 cursor-pointer transition-colors hover:bg-black/[0.025]" />
        </el-tooltip> -->

        <!-- <el-tooltip content="文档地址" effect="dark" placement="bottom">
          <ruo-yi-doc id="ruoyi-doc" class="h-full flex items-center px-2 cursor-pointer transition-colors hover:bg-black/[0.025]" />
        </el-tooltip> -->

        <!-- <screenfull id="screenfull" class="h-full flex items-center px-2 cursor-pointer transition-colors hover:bg-black/[0.025]" /> -->

        <!-- <el-tooltip content="主题模式" effect="dark" placement="bottom">
          <div class="h-full flex items-center px-2 cursor-pointer transition-colors hover:bg-black/[0.025]" @click="toggleTheme">
            <svg-icon v-if="settingsStore.isDark" icon-class="sunny" class="text-lg" />
            <svg-icon v-if="!settingsStore.isDark" icon-class="moon" class="text-lg" />
          </div>
        </el-tooltip>

        <el-tooltip content="布局大小" effect="dark" placement="bottom">
          <size-select id="size-select" class="h-full flex items-center px-2 cursor-pointer transition-colors hover:bg-black/[0.025]" />
        </el-tooltip> -->
      </template>

      <el-dropdown @command="handleCommand" class="h-full flex items-center px-2 cursor-pointer transition-colors hover:bg-black/[0.025]" trigger="hover">
        <div class="flex items-center gap-2">
          <img :src="userStore.avatar" class="w-8 h-8 rounded-full" />
          <span class="text-sm font-semibold ">{{ userStore.nickName }}</span>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <router-link to="/user/profile">
              <el-dropdown-item >
                <span class="">个人中心</span>
                </el-dropdown-item>
            </router-link>
            <!-- <el-dropdown-item command="setLayout" v-if="settingsStore.showSettings">
              <span>布局设置</span>
            </el-dropdown-item> -->
            <el-dropdown-item divided command="logout">
              <span class="">退出登录</span>
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup>
import { ElMessageBox } from 'element-plus'
import Breadcrumb from '@/components/Breadcrumb'
import TopNav from '@/components/TopNav'
import TopBar from './TopBar'
import Logo from './Sidebar/Logo'
import Hamburger from '@/components/Hamburger'
import Screenfull from '@/components/Screenfull'
import SizeSelect from '@/components/SizeSelect'
import HeaderSearch from '@/components/HeaderSearch'
// import RuoYiGit from '@/components/RuoYi/Git'
// import RuoYiDoc from '@/components/RuoYi/Doc'
import useAppStore from '@/store/modules/app'
import useUserStore from '@/store/modules/user'
import useSettingsStore from '@/store/modules/settings'

const appStore = useAppStore()
const userStore = useUserStore()
const settingsStore = useSettingsStore()

function toggleSideBar() {
  appStore.toggleSideBar()
}

function handleCommand(command) {
  switch (command) {
    case "setLayout":
      setLayout()
      break
    case "logout":
      logout()
      break
    default:
      break
  }
}

function logout() {
  ElMessageBox.confirm('确定注销并退出系统吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    userStore.logOut().then((url) => {
      if (url) {
        location.href = url
      } else {
        location.href = import.meta.env.VITE_APP_PUBLIC_PATH + '/'
      }
    })
  }).catch(() => { })
}

const emits = defineEmits(['setLayout'])
function setLayout() {
  emits('setLayout')
}

function toggleTheme() {
  settingsStore.toggleTheme()
}
</script>

<style lang='scss' scoped>
.navbar.nav3 {
  :deep(#hamburger-container) {
    display: none !important;
  }
}
</style>
