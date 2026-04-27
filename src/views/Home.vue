<template>
  <div class="home-page">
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
          <router-link to="/activity" class="nav-link activity-link">
            <el-icon><Ticket /></el-icon>
            <span>活动中心</span>
            <el-tag type="danger" size="small" effect="light">NEW</el-tag>
          </router-link>
          <router-link to="/coupons" class="nav-link">
            <el-icon><Ticket /></el-icon>
            <span>我的优惠券</span>
          </router-link>
        </div>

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
                <el-dropdown-item command="activity">
                  <el-icon><Ticket /></el-icon>
                  <span>活动中心</span>
                  <el-tag size="small" type="danger">NEW</el-tag>
                </el-dropdown-item>
                <el-dropdown-item command="coupons">
                  <el-icon><Ticket /></el-icon>
                  <span>我的优惠券</span>
                </el-dropdown-item>
                <el-dropdown-item command="cart">
                  <el-icon><ShoppingCart /></el-icon>
                  <span>购物车</span>
                  <el-tag v-if="cartCount > 0" size="small" type="danger">{{ cartCount }}</el-tag>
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

    <main class="home-main">
      <div class="main-container">
        <section class="carousel-section">
          <el-carousel
            :interval="4000"
            height="360px"
            indicator-position="outside"
            arrow="always"
          >
            <el-carousel-item v-for="(item, index) in carouselItems" :key="index">
              <div class="carousel-slide" :style="{ background: item.background }">
                <div class="carousel-content">
                  <div class="carousel-text">
                    <h2>{{ item.title }}</h2>
                    <p>{{ item.description }}</p>
                    <el-button type="primary" size="large">立即抢购</el-button>
                  </div>
                  <div class="carousel-image">
                    <img :src="item.image" :alt="item.title" />
                  </div>
                </div>
              </div>
            </el-carousel-item>
          </el-carousel>
        </section>

        <section class="category-section">
          <div class="category-list">
            <div 
              class="category-item" 
              v-for="category in categories" 
              :key="category.id"
              :class="{ 'activity-category': category.isActivity }"
              @click="handleCategoryClick(category)"
            >
              <div class="category-icon" :class="{ 'activity-icon': category.isActivity }">
                <el-icon :size="32">
                  <component :is="category.icon" />
                </el-icon>
              </div>
              <div class="category-name-wrapper">
                <span class="category-name">{{ category.name }}</span>
                <el-tag v-if="category.isActivity" type="danger" size="small" effect="light">NEW</el-tag>
              </div>
            </div>
          </div>
        </section>

        <section class="products-section">
          <div class="section-header">
            <h2 class="section-title">热门商品</h2>
            <router-link to="/category" class="more-link">查看更多 ></router-link>
          </div>

          <div class="products-grid">
            <div class="product-card" v-for="product in products" :key="product.id" @click="goToDetail(product)">
              <div class="product-image-wrapper">
                <img
                  :src="product.image"
                  :alt="product.name"
                  class="product-image"
                />
                <div class="product-overlay">
                  <el-button type="primary" size="small" @click="handleAddToCart(product)">
                    <el-icon><Plus /></el-icon>
                    加入购物车
                  </el-button>
                </div>
              </div>
              <div class="product-info">
                <h3 class="product-name">{{ product.name }}</h3>
                <p class="product-desc">{{ product.description }}</p>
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
        </section>

        <section class="recommend-section">
          <div class="section-header">
            <h2 class="section-title">新品推荐</h2>
          </div>

          <div class="products-grid">
            <div class="product-card" v-for="product in newProducts" :key="product.id" @click="goToDetail(product)">
              <div class="product-image-wrapper">
                <img
                  :src="product.image"
                  :alt="product.name"
                  class="product-image"
                />
                <div class="product-overlay">
                  <el-button type="primary" size="small" @click="handleAddToCart(product)">
                    <el-icon><Plus /></el-icon>
                    加入购物车
                  </el-button>
                </div>
                <el-tag type="success" size="small" class="product-tag">新品</el-tag>
              </div>
              <div class="product-info">
                <h3 class="product-name">{{ product.name }}</h3>
                <p class="product-desc">{{ product.description }}</p>
                <div class="product-footer">
                  <div class="product-price">
                    <span class="price-symbol">¥</span>
                    <span class="price-value">{{ product.price.toFixed(2) }}</span>
                  </div>
                </div>
              </div>
            </div>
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
import { ref, onMounted, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ShoppingCart,
  User,
  SwitchButton,
  Search,
  Plus,
  House,
  Setting,
  Ticket
} from '@element-plus/icons-vue'

const router = useRouter()

const userInfo = ref(null)
const searchKeyword = ref('')
const cartCount = ref(3)

const carouselItems = [
  {
    title: '限时特惠',
    description: '精选好物，低至5折起',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=electronics%20sale%20banner%20with%20smartphones%20and%20laptops%20modern%20clean%20design&image_size=landscape_16_9'
  },
  {
    title: '新品上市',
    description: '最新潮流，抢先体验',
    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fashion%20new%20arrivals%20banner%20clothing%20and%20accessories%20modern%20style&image_size=landscape_16_9'
  },
  {
    title: '品质生活',
    description: '家居好物，提升生活品质',
    background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=home%20decor%20and%20furniture%20banner%20cozy%20living%20room%20modern%20interior&image_size=landscape_16_9'
  }
]

const categories = [
  { id: 9, name: '优惠活动', icon: Ticket, route: '/activity', isActivity: true },
  { id: 1, name: '数码家电', icon: ShoppingCart },
  { id: 2, name: '服饰鞋包', icon: ShoppingCart },
  { id: 3, name: '食品生鲜', icon: ShoppingCart },
  { id: 4, name: '家居家装', icon: House },
  { id: 5, name: '美妆个护', icon: User },
  { id: 6, name: '运动户外', icon: ShoppingCart },
  { id: 7, name: '图书文具', icon: ShoppingCart },
  { id: 8, name: '更多分类', icon: ShoppingCart }
]

const products = ref([
  {
    id: 1,
    name: 'Apple iPhone 15 Pro Max 256GB',
    description: 'A17 Pro芯片，钛金属设计，专业级摄像系统',
    price: 9999.00,
    originalPrice: 10999.00,
    salesCount: 2568,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smartphone%20product%20photo%20premium%20mobile%20phone%20white%20background%20professional%20ecommerce&image_size=square'
  },
  {
    id: 2,
    name: 'MacBook Pro 14英寸 M3 Pro',
    description: 'M3 Pro芯片，18GB统一内存，512GB固态硬盘',
    price: 14999.00,
    originalPrice: 15999.00,
    salesCount: 1234,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=laptop%20product%20photo%20premium%20notebook%20computer%20white%20background%20ecommerce&image_size=square'
  },
  {
    id: 3,
    name: '时尚休闲连帽卫衣',
    description: '舒适纯棉面料，经典版型，多色可选',
    price: 199.00,
    originalPrice: 399.00,
    salesCount: 8956,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fashion%20hoodie%20sweatshirt%20product%20photo%20white%20background%20apparel%20ecommerce&image_size=square'
  },
  {
    id: 4,
    name: '无线蓝牙降噪耳机',
    description: '主动降噪技术，30小时续航，舒适佩戴',
    price: 599.00,
    originalPrice: 899.00,
    salesCount: 5623,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=wireless%20headphones%20product%20photo%20white%20background%20audio%20ecommerce&image_size=square'
  },
  {
    id: 5,
    name: '智能手表运动版',
    description: '全天候健康监测，GPS定位，50米防水',
    price: 1299.00,
    originalPrice: 1599.00,
    salesCount: 3456,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smartwatch%20product%20photo%20white%20background%20wearable%20technology%20ecommerce&image_size=square'
  },
  {
    id: 6,
    name: '简约商务双肩背包',
    description: '防泼水面料，大容量设计，多功能分区',
    price: 299.00,
    originalPrice: 499.00,
    salesCount: 7890,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=business%20backpack%20product%20photo%20white%20background%20bag%20ecommerce&image_size=square'
  },
  {
    id: 7,
    name: '机械键盘青轴',
    description: 'Cherry青轴，RGB背光，全键无冲',
    price: 499.00,
    originalPrice: 699.00,
    salesCount: 4567,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=mechanical%20keyboard%20product%20photo%20white%20background%20gaming%20ecommerce&image_size=square'
  },
  {
    id: 8,
    name: '护眼台灯LED',
    description: '无频闪护眼，5档亮度调节，触控开关',
    price: 159.00,
    originalPrice: 259.00,
    salesCount: 9234,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20desk%20lamp%20product%20photo%20white%20background%20lighting%20ecommerce&image_size=square'
  }
])

const newProducts = ref([
  {
    id: 101,
    name: '高端游戏显卡 RTX 4090',
    description: '性能怪兽，4K游戏无压力，DLSS 3技术',
    price: 12999.00,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=gaming%20graphics%20card%20product%20photo%20white%20background%20pc%20hardware%20ecommerce&image_size=square'
  },
  {
    id: 102,
    name: '高端游戏显示器 4K',
    description: '4K分辨率，144Hz刷新率，HDR600',
    price: 5999.00,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=gaming%20monitor%20product%20photo%20white%20background%20computer%20display%20ecommerce&image_size=square'
  },
  {
    id: 103,
    name: '高端无线游戏鼠标',
    description: '25K传感器，无线充电，70小时续航',
    price: 899.00,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=gaming%20mouse%20product%20photo%20white%20background%20computer%20peripheral%20ecommerce&image_size=square'
  },
  {
    id: 104,
    name: '高端机械键盘无线版',
    description: '无线三模，热插拔轴体，PBT键帽',
    price: 1299.00,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=premium%20mechanical%20keyboard%20product%20photo%20white%20background%20wireless%20ecommerce&image_size=square'
  }
])

const handleSearch = () => {
  if (searchKeyword.value.trim()) {
    router.push(`/search?q=${encodeURIComponent(searchKeyword.value)}`)
  } else {
    ElMessage.warning('请输入搜索关键词')
  }
}

const handleCommand = (command) => {
  switch (command) {
    case 'activity':
      router.push('/activity')
      break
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

const handleAddToCart = (product) => {
  cartCount.value++
  ElMessage.success(`已将 "${product.name}" 加入购物车`)
}

const handleCategoryClick = (category) => {
  if (category.route) {
    router.push(category.route)
  } else {
    router.push('/category')
  }
}

const goToDetail = (product) => {
  router.push(`/product/${product.id}`)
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
})
</script>

<style scoped>
.home-page {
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

.header-nav {
  display: flex;
  align-items: center;
  gap: 24px;
  flex-shrink: 0;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 15px;
  color: var(--text-regular);
  text-decoration: none;
  padding: 8px 12px;
  border-radius: var(--border-radius-sm);
  transition: all 0.2s;
  position: relative;
}

.nav-link:hover {
  color: var(--primary-color);
  background-color: rgba(64, 158, 255, 0.05);
}

.activity-link {
  color: var(--danger-color);
  font-weight: 600;
}

.activity-link:hover {
  color: var(--danger-color);
  background-color: rgba(245, 108, 108, 0.05);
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

.home-main {
  flex: 1;
}

.main-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

.carousel-section {
  margin-bottom: 24px;
  border-radius: var(--border-radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-light);
}

.carousel-slide {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.carousel-content {
  max-width: 1200px;
  width: 100%;
  padding: 0 48px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.carousel-text {
  color: white;
  max-width: 400px;
}

.carousel-text h2 {
  font-size: 48px;
  font-weight: 700;
  margin-bottom: 16px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
}

.carousel-text p {
  font-size: 20px;
  margin-bottom: 32px;
  opacity: 0.9;
}

.carousel-image {
  width: 400px;
  height: 280px;
  border-radius: var(--border-radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-dark);
}

.carousel-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.category-section {
  background-color: var(--bg-white);
  border-radius: var(--border-radius-md);
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: var(--shadow-light);
}

.category-list {
  display: flex;
  justify-content: space-around;
  flex-wrap: wrap;
  gap: 16px;
}

.category-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px 24px;
  border-radius: var(--border-radius-md);
  cursor: pointer;
  transition: all 0.2s;
  min-width: 80px;
}

.category-item:hover {
  background-color: var(--bg-color);
  transform: translateY(-2px);
}

.category-icon {
  color: var(--primary-color);
}

.category-name {
  font-size: 14px;
  color: var(--text-primary);
  font-weight: 500;
}

.category-name-wrapper {
  display: flex;
  align-items: center;
  gap: 6px;
}

.activity-category {
  background: linear-gradient(135deg, rgba(245, 108, 108, 0.1) 0%, rgba(230, 162, 60, 0.1) 100%);
  border: 1px dashed var(--danger-color);
}

.activity-category:hover {
  background: linear-gradient(135deg, rgba(245, 108, 108, 0.15) 0%, rgba(230, 162, 60, 0.15) 100%);
}

.activity-icon {
  color: var(--danger-color);
}

.products-section,
.recommend-section {
  margin-bottom: 32px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.section-title {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary);
}

.more-link {
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 14px;
  transition: color 0.2s;
}

.more-link:hover {
  color: var(--primary-color);
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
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
  height: 240px;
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

.product-info {
  padding: 16px;
}

.product-name {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-height: 1.4;
  height: 44px;
}

.product-desc {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 12px;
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
  font-size: 14px;
  color: var(--danger-color);
  font-weight: 600;
}

.price-value {
  font-size: 20px;
  color: var(--danger-color);
  font-weight: 700;
}

.price-original {
  font-size: 12px;
  color: var(--text-secondary);
  text-decoration: line-through;
}

.product-sales {
  font-size: 12px;
  color: var(--text-secondary);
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
    gap: 16px;
  }

  .header-nav {
    display: none;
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

  .carousel-content {
    flex-direction: column;
    text-align: center;
    padding: 24px;
  }

  .carousel-text h2 {
    font-size: 32px;
  }

  .carousel-text p {
    font-size: 16px;
  }

  .carousel-image {
    width: 100%;
    max-width: 300px;
    height: 200px;
    margin-top: 24px;
  }

  .category-item {
    padding: 12px 16px;
    min-width: 60px;
  }

  .products-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }

  .product-image-wrapper {
    height: 160px;
  }

  .product-info {
    padding: 12px;
  }

  .product-name {
    font-size: 14px;
    height: 38px;
  }

  .price-value {
    font-size: 16px;
  }
}
</style>
