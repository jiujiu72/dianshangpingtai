<template>
  <div class="activity-page">
    <header class="page-header">
      <div class="header-content">
        <router-link to="/" class="logo">
          <el-icon :size="24" color="#409eff">
            <ShoppingCart />
          </el-icon>
          <span class="logo-text">电商平台</span>
        </router-link>

        <div class="header-nav">
          <router-link to="/" class="nav-link">首页</router-link>
          <router-link to="/activity" class="nav-link active">活动中心</router-link>
          <router-link to="/profile" class="nav-link">个人中心</router-link>
        </div>

        <div class="header-actions">
          <router-link to="/cart" class="cart-link">
            <el-badge :value="cartCount" :hidden="cartCount === 0" class="cart-badge">
              <el-icon :size="24"><ShoppingCart /></el-icon>
            </el-badge>
          </router-link>

          <el-dropdown trigger="click" @command="handleCommand">
            <div class="user-info">
              <div class="avatar" v-if="userInfo">
                {{ userInfo.username ? userInfo.username.charAt(0).toUpperCase() : 'U' }}
              </div>
              <div class="avatar-placeholder" v-else>
                <el-icon><User /></el-icon>
              </div>
              <span class="username" v-if="userInfo">{{ userInfo.username }}</span>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="coupons">
                  <el-icon><Ticket /></el-icon>
                  <span>我的优惠券</span>
                </el-dropdown-item>
                <el-dropdown-item command="cart">
                  <el-icon><ShoppingCart /></el-icon>
                  <span>购物车</span>
                </el-dropdown-item>
                <el-dropdown-item command="profile">
                  <el-icon><User /></el-icon>
                  <span>个人信息</span>
                </el-dropdown-item>
                <el-dropdown-item command="admin">
                  <el-icon><Setting /></el-icon>
                  <span>后台管理</span>
                </el-dropdown-item>
                <el-dropdown-item divided command="logout">
                  <el-icon><SwitchButton /></el-icon>
                  <span>退出登录</span>
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </header>

    <main class="activity-main">
      <div class="main-container">
        <section class="activity-banner">
          <div class="banner-content">
            <h1>优惠活动中心</h1>
            <p>海量优惠券，等你来领！</p>
          </div>
        </section>

        <section class="coupon-section">
          <div class="section-header">
            <h2 class="section-title">可领取优惠券</h2>
            <el-tabs v-model="activeTab" class="coupon-tabs">
              <el-tab-pane label="全部" name="all" />
              <el-tab-pane label="满减券" name="1" />
              <el-tab-pane label="折扣券" name="2" />
              <el-tab-pane label="无门槛券" name="3" />
            </el-tabs>
          </div>

          <div class="coupon-grid" v-loading="loading">
            <div 
              class="coupon-card" 
              v-for="coupon in filteredCoupons" 
              :key="coupon.id"
              :class="{ 'coupon-expired': coupon.remainingCount === 0, 'coupon-claimed': coupon.claimed }"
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
                  <div class="coupon-stock">
                    <el-progress 
                      :percentage="getStockPercentage(coupon)" 
                      :stroke-width="6"
                      :color="getProgressColor(coupon)"
                    />
                    <span class="stock-text">
                      剩余 {{ coupon.remainingCount }} 张 / 总量 {{ coupon.totalCount }}
                    </span>
                  </div>
                  <div class="coupon-validity">
                    <el-icon><Clock /></el-icon>
                    <span>有效期：{{ coupon.startTime }} 至 {{ coupon.endTime }}</span>
                  </div>
                  <div class="coupon-limit">
                    <el-tag type="info" size="small">每人限领 {{ coupon.perUserLimit }} 张</el-tag>
                  </div>
                </div>

                <div class="coupon-action">
                  <el-button
                    :type="coupon.remainingCount > 0 && !coupon.claimed ? 'danger' : 'info'"
                    :disabled="coupon.remainingCount === 0 || coupon.claimed"
                    :loading="coupon.claiming"
                    size="large"
                    @click="handleClaimCoupon(coupon)"
                    class="claim-btn"
                  >
                    <template v-if="coupon.remainingCount === 0">
                      <el-icon><CircleClose /></el-icon>
                      已领完
                    </template>
                    <template v-else-if="coupon.claimed">
                      <el-icon><CircleCheck /></el-icon>
                      已领取
                    </template>
                    <template v-else>
                      <el-icon><Plus /></el-icon>
                      立即领取
                    </template>
                  </el-button>
                </div>
              </div>

              <div class="coupon-divider">
                <div class="divider-dot divider-top"></div>
                <div class="divider-dot divider-bottom"></div>
              </div>
            </div>

            <el-empty v-if="filteredCoupons.length === 0" description="暂无可用优惠券" class="empty-state">
              <router-link to="/">
                <el-button type="primary">去购物</el-button>
              </router-link>
            </el-empty>
          </div>
        </section>
      </div>
    </main>

    <footer class="page-footer">
      <div class="footer-content">
        <p>© 2024 电商平台 版权所有</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ShoppingCart,
  User,
  SwitchButton,
  Ticket,
  Plus,
  CircleCheck,
  CircleClose,
  Clock,
  Setting
} from '@element-plus/icons-vue'
import couponApi from '../api/coupon'

const router = useRouter()

const COUPON_STORAGE_KEY = 'dianshang_coupons'
const USER_CLAIM_RECORDS_KEY = 'dianshang_user_claim_records'
const USER_COUPONS_KEY = 'dianshang_user_coupons'

const userInfo = ref(null)
const loading = ref(false)
const cartCount = ref(3)
const activeTab = ref('all')

const defaultCoupons = [
  {
    id: 1,
    name: '新人专享优惠券',
    type: 1,
    discountAmount: 50,
    minAmount: 200,
    totalCount: 1000,
    claimedCount: 856,
    remainingCount: 144,
    perUserLimit: 1,
    startTime: '2024-01-01',
    endTime: '2024-12-31',
    useRules: '仅限新用户使用，不可与其他优惠叠加',
    claiming: false
  },
  {
    id: 2,
    name: '618大促8.5折券',
    type: 2,
    discountAmount: 8.5,
    minAmount: 0,
    totalCount: 5000,
    claimedCount: 4892,
    remainingCount: 108,
    perUserLimit: 2,
    startTime: '2024-06-01',
    endTime: '2024-06-20',
    useRules: '全场通用，可与满减活动叠加',
    claiming: false
  },
  {
    id: 3,
    name: '无门槛10元券',
    type: 3,
    discountAmount: 10,
    minAmount: 0,
    totalCount: 2000,
    claimedCount: 5,
    remainingCount: 1995,
    perUserLimit: 1,
    startTime: '2024-07-01',
    endTime: '2024-07-31',
    useRules: '无门槛使用，每人限领1张',
    claiming: false
  },
  {
    id: 4,
    name: '数码品类满减券',
    type: 1,
    discountAmount: 200,
    minAmount: 1000,
    totalCount: 500,
    claimedCount: 500,
    remainingCount: 0,
    perUserLimit: 1,
    startTime: '2024-05-01',
    endTime: '2024-05-31',
    useRules: '仅限数码家电品类使用',
    claiming: false
  },
  {
    id: 5,
    name: '超级会员9折券',
    type: 2,
    discountAmount: 9,
    minAmount: 0,
    totalCount: 1000,
    claimedCount: 123,
    remainingCount: 877,
    perUserLimit: 1,
    startTime: '2024-01-01',
    endTime: '2024-12-31',
    useRules: '会员专享，全场通用',
    claiming: false
  },
  {
    id: 6,
    name: '满100减20',
    type: 1,
    discountAmount: 20,
    minAmount: 100,
    totalCount: 5000,
    claimedCount: 3256,
    remainingCount: 1744,
    perUserLimit: 3,
    startTime: '2024-06-01',
    endTime: '2024-06-30',
    useRules: '全场通用，可叠加',
    claiming: false
  }
]

const couponList = ref([])
const userClaimRecords = ref({})

const getCurrentUserId = () => {
  const savedUserInfo = localStorage.getItem('userInfo')
  if (savedUserInfo) {
    const user = JSON.parse(savedUserInfo)
    return user.userId || user.id || 'default_user'
  }
  return 'default_user'
}

const loadCouponsFromStorage = () => {
  try {
    const savedCoupons = localStorage.getItem(COUPON_STORAGE_KEY)
    if (savedCoupons) {
      const parsed = JSON.parse(savedCoupons)
      if (Array.isArray(parsed) && parsed.length > 0) {
        couponList.value = parsed
        return true
      }
    }
  } catch (e) {
    console.error('Failed to load coupons from storage:', e)
  }
  return false
}

const saveCouponsToStorage = () => {
  try {
    localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(couponList.value))
  } catch (e) {
    console.error('Failed to save coupons to storage:', e)
  }
}

const loadClaimRecordsFromStorage = () => {
  try {
    const savedRecords = localStorage.getItem(USER_CLAIM_RECORDS_KEY)
    if (savedRecords) {
      userClaimRecords.value = JSON.parse(savedRecords)
    }
  } catch (e) {
    console.error('Failed to load claim records from storage:', e)
  }
}

const saveClaimRecordsToStorage = () => {
  try {
    localStorage.setItem(USER_CLAIM_RECORDS_KEY, JSON.stringify(userClaimRecords.value))
  } catch (e) {
    console.error('Failed to save claim records to storage:', e)
  }
}

const loadUserCoupons = () => {
  try {
    const saved = localStorage.getItem(USER_COUPONS_KEY)
    if (saved) {
      return JSON.parse(saved)
    }
  } catch (e) {
    console.error('Failed to load user coupons from storage:', e)
  }
  return {}
}

const saveUserCoupons = (userCoupons) => {
  try {
    localStorage.setItem(USER_COUPONS_KEY, JSON.stringify(userCoupons))
  } catch (e) {
    console.error('Failed to save user coupons to storage:', e)
  }
}

const createUserCoupon = (coupon) => {
  const userId = getCurrentUserId()
  const userCoupons = loadUserCoupons()
  
  if (!userCoupons[userId]) {
    userCoupons[userId] = []
  }
  
  const now = new Date()
  const userCoupon = {
    id: `${userId}_${coupon.id}_${now.getTime()}`,
    couponId: coupon.id,
    name: coupon.name,
    type: coupon.type,
    discountAmount: coupon.discountAmount,
    minAmount: coupon.minAmount,
    startTime: coupon.startTime,
    endTime: coupon.endTime,
    useRules: coupon.useRules,
    claimTime: now.toISOString(),
    status: 'unused',
    useTime: null,
    orderId: null
  }
  
  userCoupons[userId].push(userCoupon)
  saveUserCoupons(userCoupons)
  
  return userCoupon
}

const initializeCoupons = () => {
  const loaded = loadCouponsFromStorage()
  if (!loaded) {
    couponList.value = JSON.parse(JSON.stringify(defaultCoupons))
    saveCouponsToStorage()
  }
}

const getUserClaimCount = (couponId) => {
  const userId = getCurrentUserId()
  const userRecords = userClaimRecords.value[userId] || {}
  return userRecords[couponId] || 0
}

const isCouponClaimedByUser = (couponId, perUserLimit) => {
  const claimedCount = getUserClaimCount(couponId)
  return claimedCount >= perUserLimit
}

const addClaimRecord = (couponId) => {
  const userId = getCurrentUserId()
  if (!userClaimRecords.value[userId]) {
    userClaimRecords.value[userId] = {}
  }
  if (!userClaimRecords.value[userId][couponId]) {
    userClaimRecords.value[userId][couponId] = 0
  }
  userClaimRecords.value[userId][couponId]++
  saveClaimRecordsToStorage()
}

const mockCoupons = computed(() => {
  return couponList.value.map(coupon => ({
    ...coupon,
    claimed: isCouponClaimedByUser(coupon.id, coupon.perUserLimit)
  }))
})

const filteredCoupons = computed(() => {
  if (activeTab.value === 'all') {
    return mockCoupons.value
  }
  return mockCoupons.value.filter(item => item.type === parseInt(activeTab.value))
})

const getCouponGradient = (type) => {
  const gradients = {
    1: 'linear-gradient(135deg, #f56c6c 0%, #e6a23c 100%)',
    2: 'linear-gradient(135deg, #67c23a 0%, #409eff 100%)',
    3: 'linear-gradient(135deg, #909399 0%, #606266 100%)'
  }
  return gradients[type] || gradients[1]
}

const getStockPercentage = (coupon) => {
  if (coupon.totalCount === 0) return 0
  return Math.round((coupon.remainingCount / coupon.totalCount) * 100)
}

const getProgressColor = (coupon) => {
  const percentage = getStockPercentage(coupon)
  if (percentage > 50) return '#67c23a'
  if (percentage > 20) return '#e6a23c'
  return '#f56c6c'
}

const handleClaimCoupon = (coupon) => {
  if (coupon.remainingCount === 0) {
    ElMessage.warning('该优惠券已被抢完！')
    return
  }
  
  if (coupon.claimed) {
    const claimCount = getUserClaimCount(coupon.id)
    if (claimCount >= coupon.perUserLimit) {
      if (coupon.perUserLimit === 1) {
        ElMessage.warning('您已经领取过该优惠券了！')
      } else {
        ElMessage.warning(`您已达到领取上限（每人限领${coupon.perUserLimit}张）！`)
      }
      return
    }
  }
  
  const couponData = couponList.value.find(c => c.id === coupon.id)
  if (!couponData) {
    ElMessage.error('优惠券不存在！')
    return
  }
  
  couponData.claiming = true
  
  setTimeout(() => {
    couponData.claimedCount++
    couponData.remainingCount--
    
    addClaimRecord(coupon.id)
    saveCouponsToStorage()
    createUserCoupon(couponData)
    
    couponData.claiming = false
    
    const remainingCount = couponData.remainingCount
    ElMessage.success({
      message: `恭喜您成功领取"${couponData.name}"！${remainingCount > 0 ? `还剩 ${remainingCount} 张` : '该优惠券已抢完'}，可在「我的优惠券」中查看`,
      duration: 4000
    })
  }, 800)
}

const handleCommand = (command) => {
  switch (command) {
    case 'coupons':
      router.push('/coupons')
      break
    case 'cart':
      router.push('/cart')
      break
    case 'profile':
      router.push('/profile')
      break
    case 'admin':
      router.push('/admin')
      break
    case 'logout':
      handleLogout()
      break
  }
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
  
  loadClaimRecordsFromStorage()
  initializeCoupons()
})
</script>

<style scoped>
.activity-page {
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
  flex-shrink: 0;
}

.logo-text {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
}

.header-nav {
  display: flex;
  align-items: center;
  gap: 32px;
}

.nav-link {
  font-size: 16px;
  color: var(--text-regular);
  text-decoration: none;
  transition: color 0.2s;
  padding: 8px 0;
}

.nav-link:hover,
.nav-link.active {
  color: var(--primary-color);
}

.nav-link.active {
  font-weight: 600;
  border-bottom: 2px solid var(--primary-color);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 24px;
  flex-shrink: 0;
}

.cart-link {
  display: flex;
  align-items: center;
  color: var(--text-primary);
  text-decoration: none;
  padding: 8px;
  border-radius: 4px;
  transition: background-color 0.2s;
  position: relative;
}

.cart-link:hover {
  background-color: var(--bg-color);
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

.username {
  font-size: 14px;
  color: var(--text-primary);
  max-width: 80px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.activity-main {
  flex: 1;
}

.main-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

.activity-banner {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: var(--border-radius-lg);
  padding: 48px 64px;
  margin-bottom: 32px;
  text-align: center;
  box-shadow: var(--shadow-base);
}

.banner-content h1 {
  font-size: 48px;
  font-weight: 700;
  color: white;
  margin-bottom: 16px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
}

.banner-content p {
  font-size: 20px;
  color: rgba(255, 255, 255, 0.9);
}

.coupon-section {
  margin-bottom: 32px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
}

.section-title {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary);
}

.coupon-tabs {
  margin-right: auto;
  margin-left: 24px;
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

.coupon-expired {
  opacity: 0.7;
}

.coupon-claimed {
  opacity: 0.8;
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

.coupon-stock {
  margin-bottom: 12px;
}

.stock-text {
  font-size: 12px;
  color: var(--text-secondary);
  display: block;
  margin-top: 4px;
}

.coupon-validity {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 12px;
}

.coupon-limit {
  margin-bottom: 16px;
}

.coupon-action {
  display: flex;
  justify-content: flex-end;
}

.claim-btn {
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

.empty-state {
  grid-column: 1 / -1;
  padding: 64px 0;
}

.page-footer {
  background-color: var(--bg-white);
  border-top: 1px solid var(--border-color);
  padding: 24px 0;
  margin-top: auto;
}

.footer-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  text-align: center;
  color: var(--text-secondary);
  font-size: 14px;
}

@media (max-width: 768px) {
  .header-content {
    padding: 0 16px;
  }

  .header-nav {
    display: none;
  }

  .logo-text {
    display: none;
  }

  .username {
    display: none;
  }

  .activity-banner {
    padding: 32px 24px;
    margin-bottom: 24px;
  }

  .banner-content h1 {
    font-size: 32px;
  }

  .banner-content p {
    font-size: 16px;
  }

  .section-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .coupon-tabs {
    margin-left: 0;
    width: 100%;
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

  .claim-btn {
    min-width: 100px;
    font-size: 14px;
  }
}
</style>
