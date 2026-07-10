<template>
  <div class="sso-loading">
    <el-icon class="is-loading" :size="32"><Loading /></el-icon>
    <p>{{ message }}</p>
  </div>
</template>

<script setup>
import { Loading } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { ssoLogin } from '@/api/sso'
import { setToken } from '@/utils/auth'
import { isHttp } from '@/utils/validate'
import useUserStore from '@/store/modules/user'
import usePermissionStore from '@/store/modules/permission'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const permissionStore = usePermissionStore()
const message = ref('正在登录，请稍候...')

async function handleSsoLogin() {
  const ticket = route.query.ticket
  const redirect = route.query.redirect || '/index'

  if (!ticket) {
    ElMessage.error('缺少 ticket 参数')
    router.replace('/login')
    return
  }

  try {
    const res = await ssoLogin(ticket)
    setToken(res.token)
    userStore.token = res.token
    await userStore.getInfo()
    const accessRoutes = await permissionStore.generateRoutes()
    accessRoutes.forEach(item => {
      if (!isHttp(item.path)) {
        router.addRoute(item)
      }
    })
    router.replace(redirect)
  } catch (error) {
    message.value = 'SSO 登录失败，即将跳转登录页'
    ElMessage.error(error?.message || 'SSO 登录失败')
    setTimeout(() => router.replace('/login'), 1500)
  }
}

onMounted(() => {
  handleSsoLogin()
})
</script>

<style scoped>
.sso-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  color: #606266;
  gap: 16px;
}
</style>
