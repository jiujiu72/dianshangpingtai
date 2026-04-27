<template>
  <div class="search-page">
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
            @clear="clearSearch"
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

    <main class="search-main">
      <div class="main-container">
        <template v-if="!hasSearched">
          <div class="search-history-section" v-if="searchHistory.length > 0">
            <div class="section-header">
              <span class="section-title">搜索历史</span>
              <el-button text type="danger" @click="clearHistory">
                <el-icon><Delete /></el-icon>
                清空历史
              </el-button>
            </div>
            <div class="history-tags">
              <el-tag 
                v-for="(keyword, index) in searchHistory" 
                :key="index"
                effect="plain"
                class="history-tag"
                @click="searchFromHistory(keyword)"
              >
                {{ keyword }}
              </el-tag>
            </div>
          </div>

          <div class="hot-search-section">
            <div class="section-header">
              <span class="section-title">
                <el-icon><Star /></el-icon>
                热门搜索
              </span>
            </div>
            <div class="hot-tags">
              <div 
                class="hot-item" 
                v-for="(item, index) in hotSearches" 
                :key="index"
                @click="searchFromHot(item.keyword)"
              >
                <span class="hot-rank" :class="{ 'top-three': index < 3 }">{{ index + 1 }}</span>
                <span class="hot-keyword">{{ item.keyword }}</span>
                <span class="hot-count" v-if="item.count">{{ item.count }}万+</span>
              </div>
            </div>
          </div>
        </template>

        <template v-else>
          <el-breadcrumb separator="/" class="breadcrumb">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>搜索</el-breadcrumb-item>
            <el-breadcrumb-item>"{{ searchKeyword }}"</el-breadcrumb-item>
          </el-breadcrumb>

          <div class="search-result-section" v-if="searchResults.length > 0">
            <div class="sort-section">
              <div class="sort-actions">
                <span class="sort-label">排序：</span>
                <el-radio-group v-model="sortBy" size="small">
                  <el-radio-button value="default">综合排序</el-radio-button>
                  <el-radio-button value="sales">销量优先</el-radio-button>
                  <el-radio-button value="price-asc">价格升序</el-radio-button>
                  <el-radio-button value="price-desc">价格降序</el-radio-button>
                  <el-radio-button value="newest">最新上架</el-radio-button>
                </el-radio-group>
              </div>
              <div class="sort-info">
                找到 <span class="highlight">{{ searchResults.length }}</span> 个相关商品
              </div>
            </div>

            <div class="filter-section">
              <div class="filter-item">
                <span class="filter-label">价格区间：</span>
                <div class="price-filter">
                  <el-input
                    v-model="priceRange.min"
                    type="number"
                    placeholder="最低价"
                    size="small"
                    style="width: 100px"
                  />
                  <span class="price-separator">-</span>
                  <el-input
                    v-model="priceRange.max"
                    type="number"
                    placeholder="最高价"
                    size="small"
                    style="width: 100px"
                  />
                  <el-button size="small" type="primary" @click="applyPriceFilter">确定</el-button>
                </div>
                <div class="quick-price">
                  <el-tag 
                    v-for="(range, index) in quickPriceRanges" 
                    :key="index"
                    :type="quickPriceActive === index ? 'primary' : ''"
                    effect="plain"
                    class="quick-price-tag"
                    @click="selectQuickPrice(index)"
                  >
                    {{ range.label }}
                  </el-tag>
                </div>
              </div>
            </div>

            <div class="products-grid">
              <div 
                class="product-card" 
                v-for="product in sortedResults" 
                :key="product.id"
                @click="goToDetail(product)"
              >
                <div class="product-image-wrapper">
                  <img
                    :src="product.image"
                    :alt="product.name"
                    class="product-image"
                  />
                  <div class="product-overlay">
                    <el-button 
                      type="primary" 
                      size="small" 
                      @click.stop="handleAddToCart(product)"
                    >
                      <el-icon><Plus /></el-icon>
                      加入购物车
                    </el-button>
                  </div>
                  <el-tag 
                    v-if="product.isNew" 
                    type="success" 
                    size="small" 
                    class="product-tag"
                  >
                    新品
                  </el-tag>
                  <el-tag 
                    v-if="product.isHot" 
                    type="danger" 
                    size="small" 
                    class="product-tag hot-tag"
                  >
                    热卖
                  </el-tag>
                </div>
                <div class="product-info">
                  <h3 class="product-name">
                    <span v-html="highlightKeyword(product.name)"></span>
                  </h3>
                  <p class="product-desc">
                    <span v-html="highlightKeyword(product.description)"></span>
                  </p>
                  <div class="product-footer">
                    <div class="product-price">
                      <span class="price-symbol">¥</span>
                      <span class="price-value">{{ product.price.toFixed(2) }}</span>
                      <span class="price-original" v-if="product.originalPrice">
                        ¥{{ product.originalPrice.toFixed(2) }}
                      </span>
                    </div>
                    <div class="product-sales">
                      已售 {{ product.salesCount }} 件
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="pagination-section">
              <el-pagination
                v-model:current-page="currentPage"
                :page-size="pageSize"
                :total="filteredResults.length"
                layout="total, prev, pager, next, jumper"
                @current-change="handlePageChange"
              />
            </div>
          </div>

          <div class="empty-section" v-else>
            <el-empty description="抱歉，没有找到相关商品">
              <div class="empty-suggestions">
                <p>试试这些热门搜索：</p>
                <div class="suggestion-tags">
                  <el-tag 
                    v-for="item in hotSearches.slice(0, 6)" 
                    :key="item.keyword"
                    effect="plain"
                    class="suggestion-tag"
                    @click="searchFromHot(item.keyword)"
                  >
                    {{ item.keyword }}
                  </el-tag>
                </div>
              </div>
              <el-button type="primary" style="margin-top: 16px" @click="goHome">
                返回首页
              </el-button>
            </el-empty>
          </div>
        </template>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ShoppingCart,
  User,
  SwitchButton,
  Search,
  Plus,
  Delete,
  Star
} from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()

const userInfo = ref(null)
const searchKeyword = ref('')
const cartCount = ref(3)
const hasSearched = ref(false)
const currentPage = ref(1)
const pageSize = ref(12)
const sortBy = ref('default')
const quickPriceActive = ref(-1)

const priceRange = ref({
  min: '',
  max: ''
})

const quickPriceRanges = [
  { label: '0-100', min: 0, max: 100 },
  { label: '100-500', min: 100, max: 500 },
  { label: '500-1000', min: 500, max: 1000 },
  { label: '1000-5000', min: 1000, max: 5000 },
  { label: '5000以上', min: 5000, max: null }
]

const searchHistory = ref([
  'iPhone', 'MacBook', '蓝牙耳机', '机械键盘', '智能手表'
])

const hotSearches = ref([
  { keyword: 'iPhone 15', count: 128 },
  { keyword: '华为Mate 60', count: 96 },
  { keyword: 'MacBook Pro', count: 85 },
  { keyword: '蓝牙耳机', count: 72 },
  { keyword: '机械键盘', count: 65 },
  { keyword: '智能手表', count: 58 },
  { keyword: '游戏显示器', count: 45 },
  { keyword: '无线充电', count: 38 }
])

const products = ref([
  {
    id: 1,
    name: 'Apple iPhone 15 Pro Max 256GB',
    description: 'A17 Pro芯片，钛金属设计，专业级摄像系统',
    price: 9999.00,
    originalPrice: 10999.00,
    salesCount: 2568,
    categoryId: 1,
    brand: 'Apple',
    isNew: false,
    isHot: true,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smartphone%20product%20photo%20premium%20mobile%20phone%20white%20background%20professional%20ecommerce&image_size=square'
  },
  {
    id: 2,
    name: 'MacBook Pro 14英寸 M3 Pro',
    description: 'M3 Pro芯片，18GB统一内存，512GB固态硬盘',
    price: 14999.00,
    originalPrice: 15999.00,
    salesCount: 1234,
    categoryId: 1,
    brand: 'Apple',
    isNew: true,
    isHot: false,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=laptop%20product%20photo%20premium%20notebook%20computer%20white%20background%20ecommerce&image_size=square'
  },
  {
    id: 3,
    name: '时尚休闲连帽卫衣',
    description: '舒适纯棉面料，经典版型，多色可选',
    price: 199.00,
    originalPrice: 399.00,
    salesCount: 8956,
    categoryId: 2,
    brand: '其他',
    isNew: false,
    isHot: true,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fashion%20hoodie%20sweatshirt%20product%20photo%20white%20background%20apparel%20ecommerce&image_size=square'
  },
  {
    id: 4,
    name: '无线蓝牙降噪耳机',
    description: '主动降噪技术，30小时续航，舒适佩戴',
    price: 599.00,
    originalPrice: 899.00,
    salesCount: 5623,
    categoryId: 1,
    brand: '索尼',
    isNew: false,
    isHot: true,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=wireless%20headphones%20product%20photo%20white%20background%20audio%20ecommerce&image_size=square'
  },
  {
    id: 5,
    name: '智能手表运动版',
    description: '全天候健康监测，GPS定位，50米防水',
    price: 1299.00,
    originalPrice: 1599.00,
    salesCount: 3456,
    categoryId: 1,
    brand: '小米',
    isNew: true,
    isHot: false,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smartwatch%20product%20photo%20white%20background%20wearable%20technology%20ecommerce&image_size=square'
  },
  {
    id: 6,
    name: '简约商务双肩背包',
    description: '防泼水面料，大容量设计，多功能分区',
    price: 299.00,
    originalPrice: 499.00,
    salesCount: 7890,
    categoryId: 2,
    brand: '其他',
    isNew: false,
    isHot: false,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=business%20backpack%20product%20photo%20white%20background%20bag%20ecommerce&image_size=square'
  },
  {
    id: 7,
    name: '机械键盘青轴',
    description: 'Cherry青轴，RGB背光，全键无冲',
    price: 499.00,
    originalPrice: 699.00,
    salesCount: 4567,
    categoryId: 1,
    brand: '其他',
    isNew: false,
    isHot: false,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=mechanical%20keyboard%20product%20photo%20white%20background%20gaming%20ecommerce&image_size=square'
  },
  {
    id: 8,
    name: '护眼台灯LED',
    description: '无频闪护眼，5档亮度调节，触控开关',
    price: 159.00,
    originalPrice: 259.00,
    salesCount: 9234,
    categoryId: 4,
    brand: '其他',
    isNew: false,
    isHot: true,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20desk%20lamp%20product%20photo%20white%20background%20lighting%20ecommerce&image_size=square'
  },
  {
    id: 9,
    name: '高端游戏显卡 RTX 4090',
    description: '性能怪兽，4K游戏无压力，DLSS 3技术',
    price: 12999.00,
    salesCount: 123,
    categoryId: 1,
    brand: '其他',
    isNew: true,
    isHot: true,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=gaming%20graphics%20card%20product%20photo%20white%20background%20pc%20hardware%20ecommerce&image_size=square'
  },
  {
    id: 10,
    name: '高端游戏显示器 4K',
    description: '4K分辨率，144Hz刷新率，HDR600',
    price: 5999.00,
    salesCount: 234,
    categoryId: 1,
    brand: '其他',
    isNew: true,
    isHot: false,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=gaming%20monitor%20product%20photo%20white%20background%20computer%20display%20ecommerce&image_size=square'
  }
])

const searchResults = ref([])

const filteredResults = computed(() => {
  let result = [...searchResults.value]

  if (priceRange.value.min !== '') {
    result = result.filter(p => p.price >= Number(priceRange.value.min))
  }
  if (priceRange.value.max !== '') {
    result = result.filter(p => p.price <= Number(priceRange.value.max))
  }

  return result
})

const sortedResults = computed(() => {
  const result = [...filteredResults.value]
  
  switch (sortBy.value) {
    case 'sales':
      result.sort((a, b) => b.salesCount - a.salesCount)
      break
    case 'price-asc':
      result.sort((a, b) => a.price - b.price)
      break
    case 'price-desc':
      result.sort((a, b) => b.price - a.price)
      break
    case 'newest':
      result.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0))
      break
    default:
      break
  }

  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return result.slice(start, end)
})

const handleSearch = () => {
  const keyword = searchKeyword.value.trim()
  if (!keyword) {
    ElMessage.warning('请输入搜索关键词')
    return
  }

  if (!searchHistory.value.includes(keyword)) {
    searchHistory.value.unshift(keyword)
    if (searchHistory.value.length > 10) {
      searchHistory.value.pop()
    }
  }

  searchResults.value = products.value.filter(product => {
    const nameMatch = product.name.toLowerCase().includes(keyword.toLowerCase())
    const descMatch = product.description.toLowerCase().includes(keyword.toLowerCase())
    const brandMatch = product.brand.toLowerCase().includes(keyword.toLowerCase())
    return nameMatch || descMatch || brandMatch
  })

  hasSearched.value = true
  currentPage.value = 1
  priceRange.value = { min: '', max: '' }
  quickPriceActive.value = -1
}

const clearSearch = () => {
  hasSearched.value = false
  searchResults.value = []
}

const searchFromHistory = (keyword) => {
  searchKeyword.value = keyword
  handleSearch()
}

const searchFromHot = (keyword) => {
  searchKeyword.value = keyword
  handleSearch()
}

const clearHistory = () => {
  ElMessageBox.confirm('确定要清空搜索历史吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    searchHistory.value = []
    ElMessage.success('已清空搜索历史')
  }).catch(() => {})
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

const applyPriceFilter = () => {
  quickPriceActive.value = -1
  currentPage.value = 1
}

const selectQuickPrice = (index) => {
  if (quickPriceActive.value === index) {
    quickPriceActive.value = -1
    priceRange.value = { min: '', max: '' }
  } else {
    quickPriceActive.value = index
    priceRange.value = {
      min: quickPriceRanges[index].min.toString(),
      max: quickPriceRanges[index].max?.toString() || ''
    }
  }
  currentPage.value = 1
}

const handlePageChange = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleAddToCart = (product) => {
  cartCount.value++
  ElMessage.success(`已将 "${product.name}" 加入购物车`)
}

const goToDetail = (product) => {
  router.push(`/product/${product.id}`)
}

const goHome = () => {
  router.push('/')
}

const highlightKeyword = (text) => {
  if (!searchKeyword.value) return text
  const keyword = searchKeyword.value.trim()
  if (!keyword) return text
  
  const regex = new RegExp(`(${keyword})`, 'gi')
  return text.replace(regex, '<span style="color: #f56c6c; font-weight: 600;">$1</span>')
}

onMounted(() => {
  const savedUserInfo = localStorage.getItem('userInfo')
  if (savedUserInfo) {
    userInfo.value = JSON.parse(savedUserInfo)
  }

  const query = route.query.q
  if (query) {
    searchKeyword.value = decodeURIComponent(query)
    handleSearch()
  }
})

watch(() => route.query, (newQuery) => {
  if (newQuery.q) {
    const keyword = decodeURIComponent(newQuery.q)
    if (keyword !== searchKeyword.value) {
      searchKeyword.value = keyword
      handleSearch()
    }
  }
}, { immediate: true })
</script>

<style scoped>
.search-page {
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
  max-width: 600px;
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

.search-main {
  flex: 1;
}

.main-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

.search-history-section,
.hot-search-section {
  background-color: var(--bg-white);
  border-radius: var(--border-radius-md);
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: var(--shadow-light);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 6px;
}

.section-title .el-icon {
  color: var(--danger-color);
}

.history-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.history-tag {
  cursor: pointer;
  transition: all 0.2s;
}

.history-tag:hover {
  color: var(--primary-color);
  border-color: var(--primary-color);
}

.hot-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.hot-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: var(--border-radius-sm);
  cursor: pointer;
  transition: all 0.2s;
  background-color: var(--bg-color);
}

.hot-item:hover {
  background-color: rgba(64, 158, 255, 0.1);
}

.hot-rank {
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  background-color: var(--border-color);
  border-radius: 4px;
}

.hot-rank.top-three {
  color: white;
  background: linear-gradient(135deg, #f56c6c 0%, #e6a23c 100%);
}

.hot-keyword {
  font-size: 14px;
  color: var(--text-primary);
}

.hot-count {
  font-size: 12px;
  color: var(--danger-color);
}

.breadcrumb {
  margin-bottom: 16px;
}

.sort-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: var(--bg-white);
  border-radius: var(--border-radius-md);
  padding: 12px 16px;
  margin-bottom: 16px;
  box-shadow: var(--shadow-light);
}

.sort-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.sort-label {
  font-size: 14px;
  color: var(--text-secondary);
}

.sort-info {
  font-size: 14px;
  color: var(--text-secondary);
}

.highlight {
  color: var(--danger-color);
  font-weight: 600;
}

.filter-section {
  background-color: var(--bg-white);
  border-radius: var(--border-radius-md);
  padding: 16px;
  margin-bottom: 16px;
  box-shadow: var(--shadow-light);
}

.filter-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.filter-label {
  font-size: 14px;
  color: var(--text-secondary);
  flex-shrink: 0;
  min-width: 70px;
  padding-top: 4px;
}

.price-filter {
  display: flex;
  align-items: center;
  gap: 8px;
}

.price-separator {
  color: var(--text-secondary);
}

.quick-price {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.quick-price-tag {
  cursor: pointer;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 20px;
}

.product-card {
  background-color: var(--bg-white);
  border-radius: var(--border-radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-light);
  transition: all 0.2s;
  cursor: pointer;
}

.product-card:hover {
  box-shadow: var(--shadow-dark);
  transform: translateY(-4px);
}

.product-image-wrapper {
  position: relative;
  width: 100%;
  height: 220px;
  overflow: hidden;
  background-color: var(--bg-color);
}

.product-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.product-card:hover .product-image {
  transform: scale(1.1);
}

.product-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
}

.product-card:hover .product-overlay {
  opacity: 1;
}

.product-tag {
  position: absolute;
  top: 12px;
  left: 12px;
}

.hot-tag {
  top: 12px;
  left: auto;
  right: 12px;
}

.product-info {
  padding: 12px;
}

.product-name {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-height: 1.4;
  height: 38px;
}

.product-desc {
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 10px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.product-price {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.price-symbol {
  font-size: 12px;
  color: var(--danger-color);
  font-weight: 600;
}

.price-value {
  font-size: 18px;
  color: var(--danger-color);
  font-weight: 700;
}

.price-original {
  font-size: 11px;
  color: var(--text-secondary);
  text-decoration: line-through;
}

.product-sales {
  font-size: 11px;
  color: var(--text-secondary);
}

.pagination-section {
  display: flex;
  justify-content: center;
  margin-top: 24px;
}

.empty-section {
  display: flex;
  justify-content: center;
  padding: 48px 0;
}

.empty-suggestions {
  margin-top: 16px;
}

.empty-suggestions p {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 12px;
}

.suggestion-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
}

.suggestion-tag {
  cursor: pointer;
}

@media (max-width: 768px) {
  .header-content {
    padding: 0 16px;
    gap: 16px;
  }

  .header-search {
    max-width: none;
  }

  .logo-text {
    display: none;
  }

  .username {
    display: none;
  }

  .hot-tags {
    flex-direction: column;
    gap: 8px;
  }

  .hot-item {
    width: 100%;
  }

  .sort-section {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }

  .filter-item {
    flex-direction: column;
  }

  .products-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }

  .product-image-wrapper {
    height: 160px;
  }

  .product-info {
    padding: 10px;
  }

  .product-name {
    font-size: 13px;
    height: 36px;
  }

  .price-value {
    font-size: 16px;
  }
}
</style>