<template>
  <div class="profile-page">
    <header class="page-header">
      <div class="header-content">
        <router-link to="/" class="logo">
          <el-icon :size="24" color="#409eff">
            <ShoppingCart />
          </el-icon>
          <span class="logo-text">电商平台</span>
        </router-link>
        <div class="header-actions">
          <el-dropdown trigger="click" @command="handleCommand">
            <div class="user-info">
              <div class="avatar" v-if="userInfo">
                {{ userInfo.username ? userInfo.username.charAt(0).toUpperCase() : 'U' }}
              </div>
              <div class="avatar-placeholder" v-else>
                <el-icon><User /></el-icon>
              </div>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="home">
                  <el-icon><House /></el-icon>
                  <span>首页</span>
                </el-dropdown-item>
                <el-dropdown-item command="cart">
                  <el-icon><ShoppingCart /></el-icon>
                  <span>购物车</span>
                </el-dropdown-item>
                <el-dropdown-item command="profile" disabled>
                  <el-icon><User /></el-icon>
                  <span>个人信息</span>
                </el-dropdown-item>
                <el-dropdown-item divided command="logout">
                  <el-icon><Switch /></el-icon>
                  <span>退出登录</span>
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </header>

    <main class="profile-main">
      <div class="profile-container">
        <div class="profile-sidebar">
          <div class="user-card">
            <div class="user-avatar">
              <div class="avatar-circle" v-if="userInfo">
                {{ userInfo.username ? userInfo.username.charAt(0).toUpperCase() : 'U' }}
              </div>
              <div class="avatar-circle-placeholder" v-else>
                <el-icon :size="40"><User /></el-icon>
              </div>
            </div>
            <div class="user-name">{{ userInfo?.username || '用户' }}</div>
            <div class="user-id">ID: {{ userInfo?.userId || '1' }}</div>
          </div>

          <el-menu
            :default-active="activeMenu"
            class="sidebar-menu"
            @select="handleMenuSelect"
          >
            <el-menu-item index="info">
              <el-icon><User /></el-icon>
              <span>个人信息</span>
            </el-menu-item>
            <el-menu-item index="coupons">
              <el-icon><Ticket /></el-icon>
              <span>我的优惠券</span>
            </el-menu-item>
            <el-menu-item index="orders">
              <el-icon><ShoppingCart /></el-icon>
              <span>我的订单</span>
            </el-menu-item>
            <el-menu-item index="address">
              <el-icon><House /></el-icon>
              <span>收货地址</span>
            </el-menu-item>
            <el-menu-item index="security">
              <el-icon><Switch /></el-icon>
              <span>安全设置</span>
            </el-menu-item>
          </el-menu>
        </div>

        <div class="profile-content">
          <div class="content-card" v-if="activeMenu === 'info'">
            <h3 class="card-title">个人信息</h3>
            <el-form
              ref="profileFormRef"
              :model="profileForm"
              :rules="profileRules"
              label-width="100px"
              class="profile-form"
            >
              <el-form-item label="用户名" prop="username">
                <el-input v-model="profileForm.username" placeholder="请输入用户名" />
              </el-form-item>
              <el-form-item label="昵称" prop="nickname">
                <el-input v-model="profileForm.nickname" placeholder="请输入昵称" />
              </el-form-item>
              <el-form-item label="邮箱" prop="email">
                <el-input v-model="profileForm.email" placeholder="请输入邮箱" />
              </el-form-item>
              <el-form-item label="手机号" prop="phone">
                <el-input v-model="profileForm.phone" placeholder="请输入手机号" />
              </el-form-item>
              <el-form-item label="性别">
                <el-radio-group v-model="profileForm.gender">
                  <el-radio value="male">男</el-radio>
                  <el-radio value="female">女</el-radio>
                  <el-radio value="secret">保密</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item label="生日">
                <el-date-picker
                  v-model="profileForm.birthday"
                  type="date"
                  placeholder="选择日期"
                  value-format="YYYY-MM-DD"
                  style="width: 100%"
                />
              </el-form-item>
              <el-form-item label="个人简介">
                <el-input
                  v-model="profileForm.bio"
                  type="textarea"
                  :rows="3"
                  placeholder="请输入个人简介"
                />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleSaveProfile">保存修改</el-button>
                <el-button @click="handleResetProfile">重置</el-button>
              </el-form-item>
            </el-form>
          </div>

          <div class="content-card" v-else-if="activeMenu === 'orders'">
            <h3 class="card-title">我的订单</h3>
            <el-empty description="暂无订单">
              <router-link to="/">
                <el-button type="primary">去购物</el-button>
              </router-link>
            </el-empty>
          </div>

          <div class="content-card" v-else-if="activeMenu === 'address'">
            <h3 class="card-title">收货地址</h3>
            <el-empty description="暂无收货地址">
              <el-button type="primary">添加地址</el-button>
            </el-empty>
          </div>

          <div class="content-card" v-else-if="activeMenu === 'security'">
            <h3 class="card-title">安全设置</h3>
            <div class="security-list">
              <div class="security-item">
                <div class="security-info">
                  <el-icon :size="24"><Switch /></el-icon>
                  <div class="security-text">
                    <div class="security-title">修改密码</div>
                    <div class="security-desc">定期修改密码可以提高账户安全性</div>
                  </div>
                </div>
                <el-button text>修改</el-button>
              </div>
              <div class="security-item">
                <div class="security-info">
                  <el-icon :size="24"><User /></el-icon>
                  <div class="security-text">
                    <div class="security-title">绑定手机</div>
                    <div class="security-desc">绑定手机后可用于找回密码</div>
                  </div>
                </div>
                <el-button text>去绑定</el-button>
              </div>
              <div class="security-item">
                <div class="security-info">
                  <el-icon :size="24"><User /></el-icon>
                  <div class="security-text">
                    <div class="security-title">绑定邮箱</div>
                    <div class="security-desc">绑定邮箱后可用于接收通知</div>
                  </div>
                </div>
                <el-button text>去绑定</el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ShoppingCart, User, House, Switch, Ticket } from '@element-plus/icons-vue'

const router = useRouter()

const userInfo = ref(null)
const activeMenu = ref('info')
const profileFormRef = ref(null)

const profileForm = reactive({
  username: '',
  nickname: '',
  email: '',
  phone: '',
  gender: 'secret',
  birthday: '',
  bio: ''
})

const profileRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ]
}

const handleCommand = (command) => {
  switch (command) {
    case 'home':
      router.push('/')
      break
    case 'cart':
      router.push('/cart')
      break
    case 'profile':
      router.push('/profile')
      break
    case 'logout':
      handleLogout()
      break
  }
}

const handleMenuSelect = (index) => {
  activeMenu.value = index
  if (index === 'coupons') {
    router.push('/coupons')
  }
}

const handleSaveProfile = () => {
  if (!profileFormRef.value) return
  profileFormRef.value.validate((valid) => {
    if (valid) {
      ElMessage.success('保存成功')
    }
  })
}

const handleResetProfile = () => {
  if (userInfo.value) {
    profileForm.username = userInfo.value.username || ''
  }
  profileForm.nickname = ''
  profileForm.email = ''
  profileForm.phone = ''
  profileForm.gender = 'secret'
  profileForm.birthday = ''
  profileForm.bio = ''
}

const handleLogout = async () => {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
    
    ElMessage.success('已退出登录')
    router.push('/login')
  } catch {
  }
}

onMounted(() => {
  const savedUserInfo = localStorage.getItem('userInfo')
  if (savedUserInfo) {
    userInfo.value = JSON.parse(savedUserInfo)
    profileForm.username = userInfo.value.username || ''
  }
})
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  background-color: var(--bg-color);
  display: flex;
  flex-direction: column;
}

.page-header {
  background-color: var(--bg-white);
  border-bottom: 1px solid var(--border-color);
  box-shadow: var(--shadow-light);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
}

.logo-text {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-info {
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 12px;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.user-info:hover {
  background-color: var(--bg-color);
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 16px;
}

.avatar-placeholder {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: var(--bg-color);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
}

.profile-main {
  flex: 1;
  padding: 24px;
}

.profile-container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  gap: 24px;
}

.profile-sidebar {
  width: 240px;
  flex-shrink: 0;
}

.user-card {
  background-color: var(--bg-white);
  border-radius: var(--border-radius-md);
  padding: 24px;
  text-align: center;
  margin-bottom: 16px;
  box-shadow: var(--shadow-light);
}

.user-avatar {
  margin-bottom: 16px;
}

.avatar-circle {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 32px;
  margin: 0 auto;
}

.avatar-circle-placeholder {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background-color: var(--bg-color);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  margin: 0 auto;
}

.user-name {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.user-id {
  font-size: 14px;
  color: var(--text-secondary);
}

.sidebar-menu {
  background-color: var(--bg-white);
  border-radius: var(--border-radius-md);
  box-shadow: var(--shadow-light);
  border-right: none;
}

.profile-content {
  flex: 1;
}

.content-card {
  background-color: var(--bg-white);
  border-radius: var(--border-radius-md);
  padding: 24px;
  box-shadow: var(--shadow-light);
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border-color);
}

.profile-form {
  max-width: 500px;
}

.security-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.security-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background-color: var(--bg-color);
  border-radius: var(--border-radius-sm);
}

.security-info {
  display: flex;
  align-items: center;
  gap: 16px;
  color: var(--text-secondary);
}

.security-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.security-title {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary);
}

.security-desc {
  font-size: 14px;
  color: var(--text-secondary);
}
</style>
