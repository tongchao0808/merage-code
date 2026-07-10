<template>
  <div class="h-[50px] overflow-hidden flex items-center logo-container" :class="{ 'collapse': collapse }">
    <transition name="sidebarLogoFade">
      <router-link v-if="collapse" key="collapse" class="flex flex-row items-center justify-center" to="/">
        <img v-if="logo" :src="logo" class="w-[32px] h-[32px] flex-shrink-0 block" />
        <div v-else class="m-0 font-semibold  leading-none logo-text">{{ title }}</div>
      </router-link>
      <router-link v-else key="expand" class="flex flex-row items-center justify-start gap-3" to="/">
        <img v-if="logo" :src="logo" class="w-[32px] h-[32px] flex-shrink-0 block" />
        <div class="m-0 font-semibold  whitespace-nowrap leading-none logo-text">{{ title }}</div>
      </router-link>
    </transition>
  </div>
</template>

<script setup>
import logo from '@/assets/logo/logo.png'
import useSettingsStore from '@/store/modules/settings'
import variables from '@/assets/styles/variables.module.scss'

defineProps({
  collapse: {
    type: Boolean,
    required: true
  }
})

const title = import.meta.env.VITE_APP_TITLE
const settingsStore = useSettingsStore()
const sideTheme = computed(() => settingsStore.sideTheme)

// 获取Logo背景色
const getLogoBackground = computed(() => {
  if (settingsStore.isDark) {
    return 'var(--sidebar-bg)'
  }
  if (settingsStore.navType == 3) {
    return variables.menuLightBg
  }
  return sideTheme.value === 'theme-dark' ? variables.menuBg : variables.menuLightBg
})

// 获取Logo文字颜色
const getLogoTextColor = computed(() => {
  if (settingsStore.isDark) {
    return 'var(--sidebar-text)'
  }
  if (settingsStore.navType == 3) {
    return variables.menuLightText
  }
  return sideTheme.value === 'theme-dark' ? '#fff' : variables.menuLightText
})
</script>

<style lang="scss" scoped>
.logo-container {
  background: transparent;
  padding: 0 16px;
  margin: 16px 0;
}

.logo-text {
  color: #FFFFFF;
  font-size: 16px;
  font-weight: bold;
}

.sidebarLogoFade-enter-active {
  transition: opacity 1.5s;
}

.sidebarLogoFade-enter-from,
.sidebarLogoFade-leave-to {
  opacity: 0;
}

.collapse {
  justify-content: center;

}
</style>