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
                <el-dropdown-item command="activity">
                  <el-icon><Ticket /></el-icon>
                  <span>活动中心</span>
                </el-dropdown-item>
                <el-dropdown-item command="profile">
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
          <div class="content-card">
            <div class="card-header">
              <h3 class="card-title">我的优惠券</h3>
              <router-link to="/activity" class="go-activity">
                <el-icon><Plus /></el-icon>
                去领券
              </router-link>
            </div>

            <div class="coupon-tabs-wrapper">
              <el-tabs v-model="activeTab" class="coupon-tabs">
                <el-tab-pane label="未使用" name="unused">
                  <span class="tab-count">{{ unusedCoupons.length }}</span>
                </el-tab-pane>
                <el-tab-pane label="已使用" name="used">
                  <span class="tab-count">{{ usedCoupons.length }}</span>
                </el-tab-pane>
                <el-tab-pane label="已过期" name="expired">
                  <span class="tab-count">{{ expiredCoupons.length }}</span>
                </el-tab-pane>
              </el-tabs>
            </div>

            <div class="coupon-grid">
              <div 
                class="coupon-card" 
                v-for="coupon in currentCoupons" 
                :key="coupon.id"
                :class="{ 
                  'coupon-used': activeTab === 'used', 
                  'coupon-expired': activeTab === 'expired' 
                }"
              >
                <div class="coupon-left" :style="{ background: getCouponGradient(coupon.type) }">
                  <div class="coupon-discount">
                    <span v-if="coupon.type === 2" class="discount-text">{{ coupon.discountAmount }}</span>
                    <span v-else class="discount-text">¥{{ coupon.discountAmount }}</span>
                  </div>
                  <div class="coupon-unit">
                    {{ coupon.type === 2 ? '折' : '元' }}
                  </div>
                  <div class="coupon-condition" v-if="coupon.minAmount > 0">
                    满{{ coupon.minAmount }}可用
                  </div>
                  <div class="coupon-condition" v-else>
                    无门槛
                  </div>
                </div>

                <div class="coupon-right">
                  <div class="coupon-info">
                    <h3 class="coupon-name">{{ coupon.name }}</h3>
                    <p class="coupon-desc">{{ coupon.useRules }}</p>
                    <div class="coupon-validity">
                      <el-icon><Clock /></el-icon>
                      <span>有效期：{{ coupon.startTime }} 至 {{ coupon.endTime }}</span>
                    </div>
                    <div class="coupon-status-info" v-if="activeTab === 'used'">
                      <el-tag type="success" effect="light">
                        于 {{ coupon.useTime }} 使用
                      </el-tag>
                      <span class="order-info">订单号：{{ coupon.orderId }}</span>
                    </div>
                    <div class="coupon-status-info" v-else-if="activeTab === 'expired'">
                      <el-tag type="info" effect="light">已过期</el-tag>
                    </div>
                  </div>

                  <div class="coupon-action" v-if="activeTab === 'unused'">
                    <el-button 
                      type="primary" 
                      size="large" 
                      class="use-btn"
                      @click="handleUseCoupon(coupon)"
                    >
                      立即使用
                    </el-button>
                  </div>
                </div>

                <div class="coupon-divider">
                  <div class="divider-dot divider-top"></div>
                  <div class="divider-dot divider-bottom"></div>
                </div>

                <div class="coupon-overlay" v-if="activeTab !== 'unused'">
                  <div class="overlay-content">
                    <el-icon v-if="activeTab === 'used'" :size="48"><CircleCheck /></el-icon>
                    <el-icon v-else :size="48"><CircleClose /></el-icon>
                    <span>{{ activeTab === 'used' ? '已使用' : '已过期' }}</span>
                  </div>
                </div>
              </div>

              <el-empty 
                v-if="currentCoupons.length === 0" 
                :description="getEmptyDescription()" 
                class="empty-state"
              >
                <router-link to="/activity" v-if="activeTab === 'unused'">
                  <el-button type="primary">去领券</el-button>
                </router-link>
              </el-empty>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  ShoppingCart, 
  User, 
  House, 
  Switch, 
  Ticket,
  Plus,
  CircleCheck,
  CircleClose,
  Clock
} from '@element-plus/icons-vue'

const router = useRouter()

const USER_COUPONS_KEY = 'dianshang_user_coupons'

const userInfo = ref(null)
const activeMenu = ref('coupons')
const activeTab = ref('unused')
const userCoupons = ref([])

const getCurrentUserId = () => {
  const savedUserInfo = localStorage.getItem('userInfo')
  if (savedUserInfo) {
    const user = JSON.parse(savedUserInfo)
    return user.userId || user.id || 'default_user'
  }
  return 'default_user'
}

const loadUserCoupons = () => {
  try {
    const saved = localStorage.getItem(USER_COUPONS_KEY)
    if (saved) {
      const allUserCoupons = JSON.parse(saved)
      const userId = getCurrentUserId()
      return allUserCoupons[userId] || []
    }
  } catch (e) {
    console.error('Failed to load user coupons:', e)
  }
  return []
}

const saveUserCoupons = (coupons) => {
  try {
    const userId = getCurrentUserId()
    const saved = localStorage.getItem(USER_COUPONS_KEY)
    let allUserCoupons = {}
    if (saved) {
      allUserCoupons = JSON.parse(saved)
    }
    allUserCoupons[userId] = coupons
    localStorage.setItem(USER_COUPONS_KEY, JSON.stringify(allUserCoupons))
  } catch (e) {
    console.error('Failed to save user coupons:', e)
  }
}

const refreshUserCoupons = () => {
  userCoupons.value = loadUserCoupons()
}

const unusedCoupons = computed(() => {
  return userCoupons.value.filter(item => item.status === 'unused')
})

const usedCoupons = computed(() => {
  return userCoupons.value.filter(item => item.status === 'used')
})

const expiredCoupons = computed(() => {
  return userCoupons.value.filter(item => item.status === 'expired')
})

const currentCoupons = computed(() => {
  switch (activeTab.value) {
    case 'unused':
      return unusedCoupons.value
    case 'used':
      return usedCoupons.value
    case 'expired':
      return expiredCoupons.value
    default:
      return []
  }
})

const getCouponGradient = (type) => {
  const gradients = {
    1: 'linear-gradient(135deg, #f56c6c 0%, #e6a23c 100%)',
    2: 'linear-gradient(135deg, #67c23a 0%, #409eff 100%)',
    3: 'linear-gradient(135deg, #909399 0%, #606266 100%)'
  }
  return gradients[type] || gradients[1]
}

const getEmptyDescription = () => {
  switch (activeTab.value) {
    case 'unused':
      return '暂无可用优惠券'
    case 'used':
      return '暂无已使用的优惠券'
    case 'expired':
      return '暂无已过期的优惠券'
    default:
      return '暂无优惠券'
  }
}

const handleCommand = (command) => {
  switch (command) {
    case 'home':
      router.push('/')
      break
    case 'cart':
      router.push('/cart')
      break
    case 'activity':
      router.push('/activity')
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
  if (index === 'info') {
    router.push('/profile')
  } else if (index === 'coupons') {
    router.push('/coupons')
  }
}

const handleUseCoupon = (coupon) => {
  ElMessageBox.confirm(
    `确定要使用优惠券"${coupon.name}"吗？使用后将无法恢复。`,
    '确认使用',
    {
      confirmButtonText: '确定使用',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const coupons = loadUserCoupons()
    const couponIndex = coupons.findIndex(c => c.id === coupon.id)
    
    if (couponIndex !== -1) {
      coupons[couponIndex].status = 'used'
      coupons[couponIndex].useTime = new Date().toLocaleString('zh-CN')
      coupons[couponIndex].orderId = `ORD${Date.now()}`
      saveUserCoupons(coupons)
      refreshUserCoupons()
      ElMessage.success(`优惠券"${coupon.name}"使用成功！`)
    }
  }).catch(() => {
  })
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
  }
  
  refreshUserCoupons()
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

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border-color);
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.go-activity {
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--primary-color);
  text-decoration: none;
  font-size: 14px;
  transition: color 0.2s;
}

.go-activity:hover {
  color: var(--primary-dark);
}

.coupon-tabs-wrapper {
  margin-bottom: 24px;
}

.coupon-tabs :deep(.el-tabs__nav-wrap) {
  margin-bottom: 0;
}

.coupon-tabs :deep(.el-tabs__item) {
  font-size: 16px;
  padding: 0 32px;
  height: 48px;
  line-height: 48px;
}

.tab-count {
  background-color: var(--bg-color);
  color: var(--text-secondary);
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 10px;
  margin-left: 8px;
}

.coupon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(480px, 1fr));
  gap: 24px;
}

.coupon-card {
  display: flex;
  background-color: var(--bg-white);
  border-radius: var(--border-radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-light);
  transition: all 0.3s;
  position: relative;
}

.coupon-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-dark);
}

.coupon-used,
.coupon-expired {
  opacity: 0.7;
}

.coupon-left {
  width: 160px;
  padding: 24px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: white;
  position: relative;
  flex-shrink: 0;
}

.coupon-discount {
  display: flex;
  align-items: baseline;
  justify-content: center;
  margin-bottom: 4px;
}

.discount-text {
  font-size: 48px;
  font-weight: 700;
  line-height: 1;
}

.coupon-unit {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 12px;
}

.coupon-condition {
  font-size: 14px;
  opacity: 0.9;
  text-align: center;
}

.coupon-right {
  flex: 1;
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  position: relative;
}

.coupon-info {
  flex: 1;
}

.coupon-name {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.coupon-desc {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 16px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.coupon-validity {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 12px;
}

.coupon-status-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.order-info {
  font-size: 12px;
  color: var(--text-secondary);
}

.coupon-action {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.use-btn {
  min-width: 120px;
  border-radius: 20px;
  font-weight: 500;
}

.coupon-divider {
  width: 20px;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.divider-dot {
  width: 20px;
  height: 20px;
  background-color: var(--bg-color);
  border-radius: 50%;
  position: absolute;
  left: -10px;
}

.divider-top {
  top: -10px;
}

.divider-bottom {
  bottom: -10px;
}

.coupon-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 255, 255, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.overlay-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: var(--text-secondary);
  font-size: 16px;
  font-weight: 600;
}

.empty-state {
  grid-column: 1 / -1;
  padding: 64px 0;
}

@media (max-width: 768px) {
  .header-content {
    padding: 0 16px;
  }

  .logo-text {
    display: none;
  }

  .profile-main {
    padding: 16px;
  }

  .profile-container {
    flex-direction: column;
  }

  .profile-sidebar {
    width: 100%;
  }

  .user-card {
    display: none;
  }

  .sidebar-menu {
    display: flex;
    overflow-x: auto;
    border-bottom: none;
  }

  .sidebar-menu :deep(.el-menu-item) {
    flex-shrink: 0;
    border-bottom: none;
    border-right: 1px solid var(--border-color);
  }

  .coupon-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .coupon-left {
    width: 120px;
    padding: 16px 12px;
  }

  .discount-text {
    font-size: 36px;
  }

  .coupon-right {
    padding: 16px;
  }

  .coupon-name {
    font-size: 16px;
  }

  .use-btn {
    min-width: 100px;
    font-size: 14px;
  }

  .coupon-tabs :deep(.el-tabs__item) {
    font-size: 14px;
    padding: 0 16px;
  }
}
</style>
