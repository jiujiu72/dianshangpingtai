<template>
  <div class="reviews-page">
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

    <main class="reviews-main">
      <div class="main-container">
        <el-breadcrumb separator="/" class="breadcrumb">
          <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
          <el-breadcrumb-item :to="{ path: `/product/${productId}` }">商品详情</el-breadcrumb-item>
          <el-breadcrumb-item>用户评价</el-breadcrumb-item>
        </el-breadcrumb>

        <div class="product-summary">
          <div class="summary-card">
            <div class="rating-overview">
              <div class="rating-score">
                <span class="score">{{ productRating.toFixed(1) }}</span>
                <div class="stars">
                  <el-rate v-model="productRating" disabled :max="5" />
                </div>
                <span class="rating-label">用户评分</span>
              </div>
              <div class="rating-stats">
                <div class="rating-item" v-for="(count, rating) in ratingDistribution" :key="rating">
                  <span class="rating-label">{{ rating }}星</span>
                  <el-progress 
                    :percentage="(count / totalReviews) * 100" 
                    :stroke-width="8"
                    :show-text="false"
                    style="width: 200px"
                  />
                  <span class="rating-count">{{ count }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="reviews-filter">
          <div class="filter-tabs">
            <div 
              class="filter-tab"
              :class="{ 'is-active': activeFilter === 'all' }"
              @click="changeFilter('all')"
            >
              全部评价
              <span class="tab-count">({{ totalReviews }})</span>
            </div>
            <div 
              class="filter-tab"
              :class="{ 'is-active': activeFilter === 'good' }"
              @click="changeFilter('good')"
            >
              好评
              <span class="tab-count">({{ goodReviews }})</span>
            </div>
            <div 
              class="filter-tab"
              :class="{ 'is-active': activeFilter === 'mid' }"
              @click="changeFilter('mid')"
            >
              中评
              <span class="tab-count">({{ midReviews }})</span>
            </div>
            <div 
              class="filter-tab"
              :class="{ 'is-active': activeFilter === 'bad' }"
              @click="changeFilter('bad')"
            >
              差评
              <span class="tab-count">({{ badReviews }})</span>
            </div>
            <div 
              class="filter-tab"
              :class="{ 'is-active': activeFilter === 'images' }"
              @click="changeFilter('images')"
            >
              有图评价
              <span class="tab-count">({{ imageReviews }})</span>
            </div>
          </div>
        </div>

        <div class="reviews-list">
          <div 
            class="review-card"
            v-for="review in displayedReviews"
            :key="review.id"
          >
            <div class="review-header">
              <div class="user-info-wrapper">
                <div class="user-avatar">
                  {{ review.username ? review.username.charAt(0).toUpperCase() : 'U' }}
                </div>
                <div class="user-detail">
                  <span class="username">{{ review.username }}</span>
                  <div class="user-meta">
                    <el-rate v-model="review.rating" disabled :max="5" size="small" />
                    <span class="spec-info">{{ review.specs }}</span>
                  </div>
                </div>
              </div>
              <span class="review-date">{{ review.date }}</span>
            </div>

            <div class="review-content">
              <p class="review-text">{{ review.content }}</p>
              
              <div class="review-images" v-if="review.images && review.images.length > 0">
                <div 
                  class="review-image-item"
                  v-for="(image, index) in review.images"
                  :key="index"
                  @click="previewImage(image, index)"
                >
                  <el-image
                    :src="image"
                    fit="cover"
                    class="review-image"
                    :preview-src-list="review.images"
                    :initial-index="index"
                  />
                </div>
              </div>
            </div>

            <div class="review-footer" v-if="review.reply">
              <div class="merchant-reply">
                <div class="reply-header">
                  <el-icon><ChatDotRound /></el-icon>
                  <span class="reply-label">商家回复</span>
                  <span class="reply-date">{{ review.replyDate }}</span>
                </div>
                <p class="reply-content">{{ review.reply }}</p>
              </div>
            </div>

            <div class="review-append" v-if="review.append">
              <div class="append-header">
                <el-icon><Document /></el-icon>
                <span class="append-label">追评</span>
                <span class="append-date">{{ review.appendDate }}</span>
              </div>
              <p class="append-text">{{ review.append }}</p>
              
              <div class="review-images" v-if="review.appendImages && review.appendImages.length > 0">
                <div 
                  class="review-image-item"
                  v-for="(image, index) in review.appendImages"
                  :key="index"
                >
                  <el-image
                    :src="image"
                    fit="cover"
                    class="review-image"
                    :preview-src-list="review.appendImages"
                    :initial-index="index"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="load-more-section" v-if="hasMore">
          <el-button 
            :loading="loading"
            type="primary"
            plain
            @click="loadMore"
          >
            {{ loading ? '加载中...' : '加载更多' }}
          </el-button>
        </div>

        <div class="empty-section" v-else-if="displayedReviews.length === 0">
          <el-empty description="暂无评价数据" />
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ShoppingCart,
  User,
  SwitchButton,
  Search,
  ChatDotRound,
  Document
} from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()

const userInfo = ref(null)
const searchKeyword = ref('')
const cartCount = ref(3)
const activeFilter = ref('all')
const pageSize = ref(10)
const currentPage = ref(1)
const loading = ref(false)

const productId = computed(() => {
  return route.query.productId || 1
})

const productRating = ref(4.8)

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

const allReviews = ref([
  {
    id: 1,
    username: '用户***8',
    rating: 5,
    specs: '钛金属黑 / 256GB',
    date: '2024-01-15',
    content: '手机非常好用，速度很快，拍照效果也很出色。电池续航比上一代有所提升，一天中度使用完全没问题。外观设计也很精致，手感很好。',
    images: [
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smartphone%20unboxing%20photo%20hand%20holding%20phone%20real%20life%20review&image_size=square',
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smartphone%20camera%20sample%20photo%20nature%20landscape&image_size=square',
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smartphone%20screen%20display%20close%20up%20photo%20review&image_size=square'
    ],
    reply: '感谢您的好评！我们会继续努力为您提供优质的产品和服务。如有任何问题，欢迎随时联系我们的客服。',
    replyDate: '2024-01-16'
  },
  {
    id: 2,
    username: '科技***迷',
    rating: 5,
    specs: '钛金属白 / 512GB',
    date: '2024-01-14',
    content: 'A17 Pro芯片性能真的太强了，玩大型游戏完全不卡顿，而且发热控制得很好。相机系统也非常出色，特别是夜景模式，拍照效果令人惊艳。',
    images: [
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smartphone%20gaming%20test%20screen%20recording%20review&image_size=square'
    ],
    reply: null,
    replyDate: null,
    append: '使用了一周，体验依然很好。快充速度也不错，30分钟能充到60%左右。推荐入手！',
    appendDate: '2024-01-21',
    appendImages: [
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smartphone%20charging%20test%20photo%20review&image_size=square'
    ]
  },
  {
    id: 3,
    username: '摄影***爱',
    rating: 4,
    specs: '钛金属蓝 / 256GB',
    date: '2024-01-13',
    content: '整体不错，特别是拍照功能很强大。但是价格有点高，如果能再便宜点就更好了。另外发货速度稍微慢了一点，其他都满意。',
    images: [],
    reply: '非常感谢您的评价！关于价格问题，我们会不定期推出优惠活动，敬请关注。如果您在使用过程中有任何问题，随时联系我们。',
    replyDate: '2024-01-14'
  },
  {
    id: 4,
    username: '普通***用',
    rating: 5,
    specs: '钛金属灰 / 1TB',
    date: '2024-01-12',
    content: '第一次用这个品牌的手机，体验超出预期。系统非常流畅，应用生态也很完善。电池可以用一天半，对于我这种不怎么玩游戏的用户来说完全够用。',
    images: [
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smartphone%20daily%20use%20photo%20desk%20setup&image_size=square'
    ],
    reply: null,
    replyDate: null
  },
  {
    id: 5,
    username: '数码***达',
    rating: 3,
    specs: '钛金属黑 / 512GB',
    date: '2024-01-11',
    content: '手机性能还行，但是感觉和上一代相比提升不大。而且信号在某些地方不太稳定，希望后续系统更新能优化一下。',
    images: [],
    reply: '非常抱歉给您带来了不好的体验。关于信号问题，我们会将您的反馈提交给技术部门。如果问题持续存在，建议您联系我们的售后进行检测。',
    replyDate: '2024-01-12'
  },
  {
    id: 6,
    username: '用户***2',
    rating: 5,
    specs: '钛金属白 / 256GB',
    date: '2024-01-10',
    content: '包装很精美，手机是正品。使用了几天，各方面都很满意。客服态度也很好，有问必答。下次还会再来！',
    images: [
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smartphone%20unboxing%20experience%20box%20packaging%20photo&image_size=square'
    ],
    reply: '感谢您的支持和好评！您的满意是我们最大的动力。期待您的再次光临！',
    replyDate: '2024-01-10'
  },
  {
    id: 7,
    username: '手机***党',
    rating: 4,
    specs: '钛金属蓝 / 512GB',
    date: '2024-01-09',
    content: '屏幕显示效果很棒，看视频很舒服。就是手机稍微有点重，长时间握持有点累。其他方面都不错。',
    images: [
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smartphone%20video%20watching%20experience%20photo&image_size=square',
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smartphone%20in%20hand%20holding%20comfort%20photo&image_size=square'
    ],
    reply: null,
    replyDate: null
  },
  {
    id: 8,
    username: '评测***人',
    rating: 2,
    specs: '钛金属黑 / 1TB',
    date: '2024-01-08',
    content: '有点失望，充电速度比预期的慢，而且发热量比较大。特别是在玩游戏的时候，明显感觉到手机变烫。希望后续能优化。',
    images: [],
    reply: '非常抱歉给您带来了不好的体验。关于充电和发热问题，我们建议您尝试关闭后台不必要的应用。如果问题仍然存在，请联系我们的售后服务进行检测处理。',
    replyDate: '2024-01-09'
  }
])

const filteredReviews = computed(() => {
  let reviews = [...allReviews.value]
  
  switch (activeFilter.value) {
    case 'good':
      reviews = reviews.filter(r => r.rating >= 4)
      break
    case 'mid':
      reviews = reviews.filter(r => r.rating === 3)
      break
    case 'bad':
      reviews = reviews.filter(r => r.rating <= 2)
      break
    case 'images':
      reviews = reviews.filter(r => r.images && r.images.length > 0)
      break
    default:
      break
  }
  
  return reviews
})

const displayedReviews = computed(() => {
  const end = currentPage.value * pageSize.value
  return filteredReviews.value.slice(0, end)
})

const hasMore = computed(() => {
  return displayedReviews.value.length < filteredReviews.value.length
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

const changeFilter = (filter) => {
  activeFilter.value = filter
  currentPage.value = 1
}

const loadMore = () => {
  if (loading.value) return
  
  loading.value = true
  
  setTimeout(() => {
    currentPage.value++
    loading.value = false
    
    if (!hasMore.value) {
      ElMessage.info('没有更多评价了')
    }
  }, 800)
}

const previewImage = (image, index) => {
  console.log('Preview image:', image, index)
}

onMounted(() => {
  const savedUserInfo = localStorage.getItem('userInfo')
  if (savedUserInfo) {
    userInfo.value = JSON.parse(savedUserInfo)
  }
})
</script>

<style scoped>
.reviews-page {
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

.reviews-main {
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

.product-summary {
  margin-bottom: 24px;
}

.summary-card {
  background-color: var(--bg-white);
  border-radius: var(--border-radius-md);
  padding: 24px;
  box-shadow: var(--shadow-light);
}

.rating-overview {
  display: flex;
  gap: 60px;
}

.rating-score {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0 40px;
  border-right: 1px solid var(--border-color);
}

.score {
  font-size: 56px;
  font-weight: 700;
  color: var(--danger-color);
  line-height: 1;
  margin-bottom: 8px;
}

.stars {
  margin-bottom: 8px;
}

.rating-label {
  font-size: 14px;
  color: var(--text-secondary);
}

.rating-stats {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.rating-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.rating-label {
  font-size: 13px;
  color: var(--text-secondary);
  width: 40px;
}

.rating-count {
  font-size: 13px;
  color: var(--text-secondary);
  width: 50px;
}

.reviews-filter {
  background-color: var(--bg-white);
  border-radius: var(--border-radius-md);
  padding: 16px 20px;
  margin-bottom: 16px;
  box-shadow: var(--shadow-light);
}

.filter-tabs {
  display: flex;
  gap: 32px;
}

.filter-tab {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 15px;
  color: var(--text-regular);
  cursor: pointer;
  padding: 8px 0;
  position: relative;
  transition: color 0.2s;
}

.filter-tab:hover {
  color: var(--primary-color);
}

.filter-tab.is-active {
  color: var(--primary-color);
  font-weight: 500;
}

.filter-tab.is-active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
  background-color: var(--primary-color);
  border-radius: 1px;
}

.tab-count {
  font-size: 13px;
  color: var(--text-secondary);
}

.reviews-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.review-card {
  background-color: var(--bg-white);
  border-radius: var(--border-radius-md);
  padding: 20px;
  box-shadow: var(--shadow-light);
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.user-info-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 18px;
  flex-shrink: 0;
}

.user-detail {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.user-detail .username {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  max-width: none;
}

.user-meta {
  display: flex;
  align-items: center;
  gap: 12px;
}

.spec-info {
  font-size: 12px;
  color: var(--text-secondary);
  background-color: var(--bg-color);
  padding: 2px 8px;
  border-radius: 4px;
}

.review-date {
  font-size: 13px;
  color: var(--text-secondary);
}

.review-content {
  margin-bottom: 16px;
}

.review-text {
  font-size: 14px;
  color: var(--text-primary);
  line-height: 1.8;
  margin-bottom: 16px;
}

.review-images {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.review-image-item {
  width: 120px;
  height: 120px;
  border-radius: var(--border-radius-sm);
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.2s;
}

.review-image-item:hover {
  transform: scale(1.02);
}

.review-image {
  width: 100%;
  height: 100%;
}

.review-footer {
  padding-top: 16px;
  border-top: 1px dashed var(--border-color);
}

.merchant-reply {
  background-color: var(--bg-color);
  border-radius: var(--border-radius-sm);
  padding: 16px;
}

.reply-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.reply-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--primary-color);
}

.reply-date {
  font-size: 12px;
  color: var(--text-secondary);
  margin-left: auto;
}

.reply-content {
  font-size: 13px;
  color: var(--text-regular);
  line-height: 1.6;
  margin: 0;
}

.review-append {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px dashed var(--border-color);
}

.append-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.append-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--warning-color);
}

.append-date {
  font-size: 12px;
  color: var(--text-secondary);
}

.append-text {
  font-size: 14px;
  color: var(--text-primary);
  line-height: 1.8;
  margin-bottom: 12px;
}

.load-more-section {
  text-align: center;
  padding: 24px 0;
}

.load-more-section .el-button {
  padding: 12px 48px;
  font-size: 15px;
}

.empty-section {
  padding: 48px 0;
}

@media (max-width: 768px) {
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

  .main-container {
    padding: 16px;
  }

  .rating-overview {
    flex-direction: column;
    gap: 32px;
  }

  .rating-score {
    border-right: none;
    border-bottom: 1px solid var(--border-color);
    padding: 0 0 24px 0;
  }

  .filter-tabs {
    flex-wrap: wrap;
    gap: 16px;
  }

  .filter-tab {
    font-size: 14px;
  }

  .review-card {
    padding: 16px;
  }

  .review-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .user-meta {
    flex-wrap: wrap;
    gap: 8px;
  }

  .review-image-item {
    width: 80px;
    height: 80px;
  }
}
</style>