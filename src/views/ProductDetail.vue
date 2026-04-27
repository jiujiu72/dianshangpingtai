<template>
  <div class="product-detail-page">
    <header class="page-header">
      <div class="header-content">
        <router-link to="/" class="logo">
          <el-icon :size="24" color="#409eff">
            <ShoppingCart />
          </el-icon>
          <span class="logo-text">电商平台</span>
        </router-link>

        <div class="header-search">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索商品..."
            prefix-icon="Search"
            size="large"
            clearable
            @keyup.enter="handleSearch"
          >
            <template #append>
              <el-button type="primary" @click="handleSearch">
                <el-icon><Search /></el-icon>
              </el-button>
            </template>
          </el-input>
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
                <el-dropdown-item command="cart">
                  <el-icon><ShoppingCart /></el-icon>
                  <span>购物车</span>
                  <el-tag v-if="cartCount > 0" size="small" type="danger">{{ cartCount }}</el-tag>
                </el-dropdown-item>
                <el-dropdown-item command="profile">
                  <el-icon><User /></el-icon>
                  <span>个人信息</span>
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

    <main class="detail-main">
      <div class="main-container">
        <el-breadcrumb separator="/" class="breadcrumb">
          <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
          <el-breadcrumb-item :to="{ path: '/category' }">商品分类</el-breadcrumb-item>
          <el-breadcrumb-item>{{ product.name }}</el-breadcrumb-item>
        </el-breadcrumb>

        <div class="product-info-section">
          <div class="product-gallery">
            <div class="main-image-wrapper">
              <el-carousel
                v-model:active-index="activeImageIndex"
                :interval="0"
                height="400px"
                indicator-position="outside"
                arrow="hover"
              >
                <el-carousel-item v-for="(image, index) in productImages" :key="index">
                  <el-image
                    :src="image"
                    :preview-src-list="productImages"
                    :initial-index="index"
                    fit="contain"
                    class="main-image"
                  />
                </el-carousel-item>
              </el-carousel>
            </div>
            <div class="thumbnail-list">
              <div 
                class="thumbnail-item" 
                v-for="(image, index) in productImages" 
                :key="index"
                :class="{ active: activeImageIndex === index }"
                @click="activeImageIndex = index"
              >
                <el-image :src="image" fit="cover" class="thumbnail" />
              </div>
            </div>
          </div>

          <div class="product-details">
            <h1 class="product-title">{{ product.name }}</h1>
            <p class="product-subtitle">{{ product.description }}</p>

            <div class="price-section">
              <div class="price-row">
                <span class="price-label">促销价</span>
                <span class="price-symbol">¥</span>
                <span class="price-value">{{ product.price.toFixed(2) }}</span>
                <span class="price-original" v-if="product.originalPrice">
                  ¥{{ product.originalPrice.toFixed(2) }}
                </span>
                <span class="discount-tag" v-if="product.discount">
                  {{ product.discount }}折
                </span>
              </div>
              <div class="promo-tags" v-if="product.promotions">
                <el-tag 
                  v-for="(promo, index) in product.promotions" 
                  :key="index"
                  type="danger"
                  effect="plain"
                  size="small"
                >
                  {{ promo }}
                </el-tag>
              </div>
            </div>

            <div class="service-section">
              <div class="service-row">
                <span class="service-label">服务保障</span>
                <div class="service-tags">
                  <span class="service-tag" v-for="(service, index) in product.services" :key="index">
                    <el-icon><Check /></el-icon>
                    {{ service }}
                  </span>
                </div>
              </div>
            </div>

            <div class="spec-section">
              <div class="spec-row">
                <span class="spec-label">已选</span>
                <span class="spec-value">{{ selectedSpecsText }}</span>
                <el-button text type="primary" @click="openSpecDialog">
                  选择规格
                  <el-icon><ArrowRight /></el-icon>
                </el-button>
              </div>
            </div>

            <div class="quantity-section">
              <div class="quantity-row">
                <span class="quantity-label">数量</span>
                <el-input-number 
                  v-model="quantity" 
                  :min="1" 
                  :max="product.stock"
                  size="large"
                />
                <span class="stock-info">库存 {{ product.stock }} 件</span>
              </div>
            </div>

            <div class="action-section">
              <el-button 
                size="large" 
                class="action-btn cart-btn"
                @click="handleAddToCart"
              >
                <el-icon><ShoppingCart /></el-icon>
                加入购物车
              </el-button>
              <el-button 
                type="primary" 
                size="large" 
                class="action-btn buy-btn"
                @click="handleBuyNow"
              >
                立即购买
              </el-button>
            </div>
          </div>
        </div>

        <div class="product-tabs-section">
          <el-tabs v-model="activeTab" class="product-tabs">
            <el-tab-pane label="商品详情" name="detail">
              <div class="tab-content detail-content">
                <div class="detail-section">
                  <h3 class="detail-title">商品参数</h3>
                  <el-table :data="productParams" :show-header="false" border stripe>
                    <el-table-column prop="label" width="150" align="right" />
                    <el-table-column prop="value" />
                  </el-table>
                </div>

                <div class="detail-section">
                  <h3 class="detail-title">商品介绍</h3>
                  <div class="intro-images">
                    <el-image 
                      v-for="(image, index) in productIntroImages" 
                      :key="index"
                      :src="image" 
                      fit="contain"
                      class="intro-image"
                    />
                  </div>
                </div>
              </div>
            </el-tab-pane>

            <el-tab-pane label="用户评价" name="reviews">
              <div class="tab-content reviews-content">
                <div class="reviews-summary">
                  <div class="rating-overview">
                    <div class="rating-score">
                      <span class="score">{{ product.rating.toFixed(1) }}</span>
                      <div class="stars">
                        <el-rate v-model="product.rating" disabled :max="5" />
                      </div>
                    </div>
                    <div class="rating-stats">
                      <div class="rating-item" v-for="(count, rating) in ratingDistribution" :key="rating">
                        <span class="rating-label">{{ rating }}星</span>
                        <el-progress 
                          :percentage="(count / totalReviews) * 100" 
                          :stroke-width="8"
                          :show-text="false"
                          style="width: 150px"
                        />
                        <span class="rating-count">{{ count }}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="reviews-filter">
                  <el-button-group>
                    <el-button 
                      :type="activeReviewFilter === 'all' ? 'primary' : 'default'"
                      @click="activeReviewFilter = 'all'"
                    >
                      全部 ({{ totalReviews }})
                    </el-button>
                    <el-button 
                      :type="activeReviewFilter === 'good' ? 'primary' : 'default'"
                      @click="activeReviewFilter = 'good'"
                    >
                      好评 ({{ goodReviews }})
                    </el-button>
                    <el-button 
                      :type="activeReviewFilter === 'mid' ? 'primary' : 'default'"
                      @click="activeReviewFilter = 'mid'"
                    >
                      中评 ({{ midReviews }})
                    </el-button>
                    <el-button 
                      :type="activeReviewFilter === 'bad' ? 'primary' : 'default'"
                      @click="activeReviewFilter = 'bad'"
                    >
                      差评 ({{ badReviews }})
                    </el-button>
                    <el-button 
                      :type="activeReviewFilter === 'images' ? 'primary' : 'default'"
                      @click="activeReviewFilter = 'images'"
                    >
                      有图 ({{ imageReviews }})
                    </el-button>
                  </el-button-group>
                </div>

                <div class="view-all-reviews">
                  <el-button type="primary" text @click="goToReviews">
                    查看全部评价
                    <el-icon><ArrowRight /></el-icon>
                  </el-button>
                </div>
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>
    </main>

    <div class="bottom-action-bar" v-show="showBottomBar">
      <div class="bar-container">
        <div class="bar-actions">
          <router-link to="/" class="bar-link">
            <el-icon><House /></el-icon>
            <span>首页</span>
          </router-link>
          <router-link to="/cart" class="bar-link">
            <el-badge :value="cartCount" :hidden="cartCount === 0">
              <el-icon><ShoppingCart /></el-icon>
            </el-badge>
            <span>购物车</span>
          </router-link>
        </div>
        <div class="bar-buttons">
          <el-button class="bar-btn cart-btn" @click="handleAddToCart">
            加入购物车
          </el-button>
          <el-button type="primary" class="bar-btn buy-btn" @click="handleBuyNow">
            立即购买
          </el-button>
        </div>
      </div>
    </div>

    <SpecSelector
      v-model="specDialogVisible"
      :product="product"
      :selected-specs="selectedSpecs"
      @confirm="handleSpecConfirm"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ShoppingCart,
  User,
  SwitchButton,
  Search,
  House,
  Check,
  ArrowRight
} from '@element-plus/icons-vue'
import SpecSelector from '../components/SpecSelector.vue'

const router = useRouter()
const route = useRoute()

const userInfo = ref(null)
const searchKeyword = ref('')
const cartCount = ref(3)
const activeImageIndex = ref(0)
const activeTab = ref('detail')
const specDialogVisible = ref(false)
const quantity = ref(1)
const showBottomBar = ref(false)
const activeReviewFilter = ref('all')

const selectedSpecs = ref({
  color: '',
  size: '',
  version: ''
})

const product = ref({
  id: 1,
  name: 'Apple iPhone 15 Pro Max 256GB 钛金属设计 专业级摄像系统',
  description: 'A17 Pro芯片，钛金属设计，专业级摄像系统，全天候显示，全天候显示',
  price: 9999.00,
  originalPrice: 10999.00,
  discount: 9.1,
  salesCount: 2568,
  stock: 99,
  rating: 4.8,
  brand: 'Apple',
  promotions: ['限时特惠', '满2000减100', '新用户专享'],
  services: ['正品保证', '7天无理由退货', '极速退款', '上门服务'],
  specs: {
    color: ['钛金属黑', '钛金属白', '钛金属蓝', '钛金属灰'],
    size: ['256GB', '512GB', '1TB'],
    version: ['公开版', '合约版']
  },
  defaultSpecs: {
    color: '钛金属黑',
    size: '256GB',
    version: '公开版'
  }
})

const productImages = ref([
  'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smartphone%20product%20photo%20premium%20mobile%20phone%20white%20background%20professional%20ecommerce&image_size=square',
  'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smartphone%20back%20view%20camera%20module%20product%20photo%20white%20background&image_size=square',
  'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smartphone%20side%20view%20product%20photo%20white%20background%20ecommerce&image_size=square',
  'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smartphone%20unboxing%20product%20photo%20white%20background%20premium&image_size=square'
])

const productIntroImages = ref([
  'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smartphone%20feature%20showcase%20infographic%20camera%20specs&image_size=landscape_4_3',
  'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smartphone%20display%20technology%20feature%20showcase%20infographic&image_size=landscape_4_3',
  'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smartphone%20battery%20life%20feature%20showcase%20infographic&image_size=landscape_4_3'
])

const productParams = ref([
  { label: '品牌', value: 'Apple' },
  { label: '型号', value: 'iPhone 15 Pro Max' },
  { label: '颜色', value: '钛金属黑/白/蓝/灰' },
  { label: '存储容量', value: '256GB/512GB/1TB' },
  { label: '处理器', value: 'A17 Pro芯片' },
  { label: '屏幕尺寸', value: '6.7英寸' },
  { label: '后置摄像头', value: '4800万像素主摄' },
  { label: '前置摄像头', value: '1200万像素' },
  { label: '电池容量', value: '4422mAh' },
  { label: '充电功率', value: '27W有线充电' },
  { label: '网络类型', value: '5G全网通' },
  { label: '操作系统', value: 'iOS 17' }
])

const ratingDistribution = ref({
  5: 1256,
  4: 345,
  3: 89,
  2: 34,
  1: 12
})

const totalReviews = computed(() => {
  return Object.values(ratingDistribution.value).reduce((a, b) => a + b, 0)
})

const goodReviews = computed(() => {
  return ratingDistribution.value[5] + ratingDistribution.value[4]
})

const midReviews = computed(() => {
  return ratingDistribution.value[3]
})

const badReviews = computed(() => {
  return ratingDistribution.value[2] + ratingDistribution.value[1]
})

const imageReviews = computed(() => {
  return Math.floor(totalReviews.value * 0.6)
})

const selectedSpecsText = computed(() => {
  const specs = []
  if (selectedSpecs.value.color) specs.push(selectedSpecs.value.color)
  if (selectedSpecs.value.size) specs.push(selectedSpecs.value.size)
  if (selectedSpecs.value.version) specs.push(selectedSpecs.value.version)
  return specs.length > 0 ? specs.join(' / ') : '请选择规格'
})

const handleSearch = () => {
  if (searchKeyword.value.trim()) {
    router.push(`/search?q=${encodeURIComponent(searchKeyword.value)}`)
  } else {
    ElMessage.warning('请输入搜索关键词')
  }
}

const handleCommand = (command) => {
  switch (command) {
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

const openSpecDialog = () => {
  specDialogVisible.value = true
}

const handleSpecConfirm = (specs) => {
  selectedSpecs.value = { ...specs }
  ElMessage.success('规格选择成功')
}

const handleAddToCart = () => {
  if (!selectedSpecs.value.color || !selectedSpecs.value.size) {
    specDialogVisible.value = true
    ElMessage.warning('请先选择商品规格')
    return
  }
  
  cartCount.value++
  ElMessage.success(`已将 "${product.value.name}" 加入购物车`)
}

const handleBuyNow = () => {
  if (!selectedSpecs.value.color || !selectedSpecs.value.size) {
    specDialogVisible.value = true
    ElMessage.warning('请先选择商品规格')
    return
  }
  
  ElMessage.success('即将跳转到支付页面')
}

const goToReviews = () => {
  router.push(`/reviews?productId=${product.value.id}`)
}

const handleScroll = () => {
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop
  showBottomBar.value = scrollTop > 500
}

onMounted(() => {
  const savedUserInfo = localStorage.getItem('userInfo')
  if (savedUserInfo) {
    userInfo.value = JSON.parse(savedUserInfo)
  }

  if (product.value.defaultSpecs) {
    selectedSpecs.value = { ...product.value.defaultSpecs }
  }

  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.product-detail-page {
  min-height: 100vh;
  background-color: var(--bg-color);
  display: flex;
  flex-direction: column;
  padding-bottom: 70px;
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
  gap: 32px;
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

.header-search {
  flex: 1;
  max-width: 500px;
}

.header-search :deep(.el-input__wrapper) {
  border-radius: 24px 0 0 24px;
  padding-left: 16px;
}

.header-search :deep(.el-input-group__append) {
  border-radius: 0 24px 24px 0;
  padding: 0;
  border: none;
  background: transparent;
}

.header-search :deep(.el-input-group__append .el-button) {
  border-radius: 0 24px 24px 0;
  border: none;
  padding: 0 24px;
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

.cart-badge {
  display: flex;
  align-items: center;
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

.detail-main {
  flex: 1;
}

.main-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

.breadcrumb {
  margin-bottom: 16px;
}

.product-info-section {
  display: flex;
  gap: 32px;
  background-color: var(--bg-white);
  border-radius: var(--border-radius-md);
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: var(--shadow-light);
}

.product-gallery {
  width: 400px;
  flex-shrink: 0;
}

.main-image-wrapper {
  width: 100%;
  height: 400px;
  border-radius: var(--border-radius-md);
  overflow: hidden;
  background-color: var(--bg-color);
}

.main-image {
  width: 100%;
  height: 100%;
}

.thumbnail-list {
  display: flex;
  gap: 12px;
  margin-top: 16px;
}

.thumbnail-item {
  width: 70px;
  height: 70px;
  border-radius: var(--border-radius-sm);
  overflow: hidden;
  border: 2px solid transparent;
  cursor: pointer;
  transition: all 0.2s;
}

.thumbnail-item:hover {
  border-color: var(--primary-light);
}

.thumbnail-item.active {
  border-color: var(--primary-color);
}

.thumbnail {
  width: 100%;
  height: 100%;
}

.product-details {
  flex: 1;
  min-width: 0;
}

.product-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
  line-height: 1.4;
}

.product-subtitle {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 16px;
}

.price-section {
  background: linear-gradient(135deg, rgba(245, 108, 108, 0.05) 0%, rgba(245, 108, 108, 0.02) 100%);
  padding: 16px;
  border-radius: var(--border-radius-md);
  margin-bottom: 16px;
}

.price-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 12px;
}

.price-label {
  font-size: 14px;
  color: var(--text-secondary);
}

.price-symbol {
  font-size: 16px;
  color: var(--danger-color);
  font-weight: 600;
}

.price-value {
  font-size: 28px;
  color: var(--danger-color);
  font-weight: 700;
}

.price-original {
  font-size: 14px;
  color: var(--text-secondary);
  text-decoration: line-through;
}

.discount-tag {
  font-size: 12px;
  color: white;
  background-color: var(--danger-color);
  padding: 2px 8px;
  border-radius: 4px;
}

.promo-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.service-section {
  padding: 12px 0;
  border-bottom: 1px dashed var(--border-color);
  margin-bottom: 16px;
}

.service-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.service-label {
  font-size: 14px;
  color: var(--text-secondary);
  flex-shrink: 0;
}

.service-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.service-tag {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: var(--text-regular);
}

.service-tag .el-icon {
  color: var(--success-color);
}

.spec-section {
  padding: 12px 0;
  border-bottom: 1px dashed var(--border-color);
  margin-bottom: 16px;
}

.spec-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.spec-label {
  font-size: 14px;
  color: var(--text-secondary);
  flex-shrink: 0;
}

.spec-value {
  font-size: 14px;
  color: var(--text-primary);
  flex: 1;
}

.quantity-section {
  padding: 12px 0;
  margin-bottom: 24px;
}

.quantity-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.quantity-label {
  font-size: 14px;
  color: var(--text-secondary);
  flex-shrink: 0;
}

.stock-info {
  font-size: 13px;
  color: var(--text-secondary);
}

.action-section {
  display: flex;
  gap: 16px;
}

.action-btn {
  flex: 1;
  height: 48px;
  font-size: 16px;
  font-weight: 500;
}

.cart-btn {
  background-color: #ffedd5;
  color: #ea580c;
  border: none;
}

.cart-btn:hover {
  background-color: #fed7aa;
  color: #ea580c;
}

.buy-btn {
  background: linear-gradient(135deg, #f56c6c 0%, #e64343 100%);
  border: none;
}

.buy-btn:hover {
  background: linear-gradient(135deg, #e64343 0%, #c92a2a 100%);
}

.product-tabs-section {
  background-color: var(--bg-white);
  border-radius: var(--border-radius-md);
  box-shadow: var(--shadow-light);
  overflow: hidden;
}

.product-tabs {
  margin-bottom: 0;
}

:deep(.product-tabs .el-tabs__header) {
  padding: 0 24px;
  background-color: var(--bg-white);
  border-bottom: 1px solid var(--border-color);
}

:deep(.product-tabs .el-tabs__item) {
  font-size: 16px;
  font-weight: 500;
  height: 50px;
  line-height: 50px;
}

.tab-content {
  padding: 24px;
}

.detail-section {
  margin-bottom: 32px;
}

.detail-section:last-child {
  margin-bottom: 0;
}

.detail-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 2px solid var(--primary-color);
  display: inline-block;
}

.intro-images {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.intro-image {
  width: 100%;
  border-radius: var(--border-radius-md);
}

.reviews-summary {
  padding: 24px;
  background-color: var(--bg-color);
  border-radius: var(--border-radius-md);
  margin-bottom: 24px;
}

.rating-overview {
  display: flex;
  gap: 48px;
}

.rating-score {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.score {
  font-size: 48px;
  font-weight: 700;
  color: var(--danger-color);
  line-height: 1;
}

.rating-stats {
  flex: 1;
}

.rating-item {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.rating-item:last-child {
  margin-bottom: 0;
}

.rating-label {
  font-size: 13px;
  color: var(--text-secondary);
  width: 40px;
}

.rating-count {
  font-size: 13px;
  color: var(--text-secondary);
  width: 40px;
}

.reviews-filter {
  margin-bottom: 24px;
}

.view-all-reviews {
  text-align: center;
  padding: 16px;
  background-color: var(--bg-color);
  border-radius: var(--border-radius-md);
}

.bottom-action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: var(--bg-white);
  border-top: 1px solid var(--border-color);
  box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.05);
  z-index: 99;
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.bar-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 8px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.bar-actions {
  display: flex;
  gap: 24px;
}

.bar-link {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 12px;
  transition: color 0.2s;
}

.bar-link:hover {
  color: var(--primary-color);
}

.bar-buttons {
  display: flex;
  gap: 12px;
}

.bar-btn {
  min-width: 120px;
  height: 40px;
}

@media (max-width: 768px) {
  .product-detail-page {
    padding-bottom: 60px;
  }

  .header-content {
    padding: 0 16px;
    gap: 16px;
  }

  .header-search {
    display: none;
  }

  .logo-text {
    display: none;
  }

  .username {
    display: none;
  }

  .product-info-section {
    flex-direction: column;
    gap: 24px;
    padding: 16px;
  }

  .product-gallery {
    width: 100%;
  }

  .main-image-wrapper {
    height: 300px;
  }

  .thumbnail-list {
    overflow-x: auto;
    padding-bottom: 8px;
  }

  .thumbnail-item {
    flex-shrink: 0;
  }

  .action-section {
    flex-direction: column;
  }

  .action-btn {
    width: 100%;
  }

  .product-tabs-section {
    border-radius: 0;
  }

  .tab-content {
    padding: 16px;
  }

  .rating-overview {
    flex-direction: column;
    gap: 24px;
  }

  .bar-container {
    padding: 8px 16px;
  }

  .bar-buttons {
    flex: 1;
  }

  .bar-btn {
    flex: 1;
    min-width: auto;
  }
}
</style>