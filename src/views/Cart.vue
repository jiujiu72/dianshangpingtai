<template>
  <div class="cart-page">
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
                <el-dropdown-item command="cart" disabled>
                  <el-icon><ShoppingCart /></el-icon>
                  <span>购物车</span>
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

    <main class="cart-main">
      <div class="cart-container">
        <h2 class="page-title">我的购物车</h2>

        <div class="cart-empty" v-if="cartItems.length === 0">
          <el-icon :size="80" color="#c0c4cc">
            <ShoppingCart />
          </el-icon>
          <p>购物车空空如也</p>
          <router-link to="/">
            <el-button type="primary" size="large">去逛逛</el-button>
          </router-link>
        </div>

        <div class="cart-content" v-else>
          <div class="cart-header">
            <el-checkbox v-model="allSelected" @change="handleSelectAll">全选</el-checkbox>
            <span class="header-info">商品信息</span>
            <span class="header-price">单价</span>
            <span class="header-quantity">数量</span>
            <span class="header-subtotal">小计</span>
            <span class="header-action">操作</span>
          </div>

          <div class="cart-items">
            <div class="cart-item" v-for="item in cartItems" :key="item.id">
              <el-checkbox v-model="item.selected" @change="handleItemChange"></el-checkbox>
              <div class="item-image">
                <img :src="item.image" :alt="item.name" />
              </div>
              <div class="item-info">
                <h3 class="item-name">{{ item.name }}</h3>
                <p class="item-desc">{{ item.description }}</p>
              </div>
              <div class="item-price">¥{{ item.price.toFixed(2) }}</div>
              <div class="item-quantity">
                <el-input-number
                  v-model="item.quantity"
                  :min="1"
                  :max="item.stock || 99"
                  size="small"
                  @change="handleQuantityChange"
                />
              </div>
              <div class="item-subtotal">¥{{ (item.price * item.quantity).toFixed(2) }}</div>
              <div class="item-action">
                <el-button type="danger" text @click="handleRemoveItem(item)">删除</el-button>
              </div>
            </div>
          </div>

          <div class="cart-footer">
            <div class="footer-left">
              <el-checkbox v-model="allSelected" @change="handleSelectAll">全选</el-checkbox>
              <el-button type="danger" text @click="handleClearSelected">删除选中</el-button>
            </div>
            <div class="footer-right">
              <span class="selected-count">已选 <em>{{ selectedCount }}</em> 件商品</span>
              <span class="total-price">
                合计：<em>¥{{ totalPrice.toFixed(2) }}</em>
              </span>
              <el-button type="primary" size="large" :disabled="selectedCount === 0" @click="handleCheckout">
                结算
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ShoppingCart, User, House, SwitchButton } from '@element-plus/icons-vue'

const router = useRouter()

const userInfo = ref(null)

const cartItems = ref([
  {
    id: 1,
    name: '时尚休闲短袖T恤',
    description: '舒适透气，夏季必备',
    price: 99.00,
    quantity: 2,
    stock: 10,
    selected: true,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fashion%20casual%20t-shirt%20product%20photo%20white%20background&image_size=square'
  },
  {
    id: 2,
    name: '智能无线蓝牙耳机',
    description: '降噪功能，续航持久',
    price: 299.00,
    quantity: 1,
    stock: 5,
    selected: true,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=wireless%20bluetooth%20earbuds%20product%20photo%20white%20background&image_size=square'
  },
  {
    id: 3,
    name: '简约双肩背包',
    description: '大容量，商务休闲两用',
    price: 159.00,
    quantity: 1,
    stock: 8,
    selected: false,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=simple%20backpack%20product%20photo%20white%20background&image_size=square'
  }
])

const allSelected = ref(false)

const selectedCount = computed(() => {
  return cartItems.value.filter(item => item.selected).length
})

const totalPrice = computed(() => {
  return cartItems.value
    .filter(item => item.selected)
    .reduce((sum, item) => sum + item.price * item.quantity, 0)
})

const handleSelectAll = (val) => {
  cartItems.value.forEach(item => {
    item.selected = val
  })
}

const handleItemChange = () => {
  allSelected.value = cartItems.value.every(item => item.selected)
}

const handleQuantityChange = () => {
  // 数量变化时自动更新小计
}

const handleRemoveItem = (item) => {
  ElMessageBox.confirm('确定要删除该商品吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = cartItems.value.indexOf(item)
    if (index > -1) {
      cartItems.value.splice(index, 1)
    }
    ElMessage.success('已删除')
  }).catch(() => {})
}

const handleClearSelected = () => {
  if (selectedCount.value === 0) {
    ElMessage.warning('请先选择要删除的商品')
    return
  }
  ElMessageBox.confirm('确定要删除选中的商品吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    cartItems.value = cartItems.value.filter(item => !item.selected)
    ElMessage.success('已删除选中商品')
  }).catch(() => {})
}

const handleCheckout = () => {
  ElMessage.success('结算功能开发中')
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
  
  allSelected.value = cartItems.value.every(item => item.selected)
})
</script>

<style scoped>
.cart-page {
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

.cart-main {
  flex: 1;
  padding: 24px;
}

.cart-container {
  max-width: 1200px;
  margin: 0 auto;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 24px;
}

.cart-empty {
  text-align: center;
  padding: 80px 0;
  background-color: var(--bg-white);
  border-radius: var(--border-radius-md);
}

.cart-empty p {
  font-size: 16px;
  color: var(--text-secondary);
  margin: 16px 0 24px;
}

.cart-content {
  background-color: var(--bg-white);
  border-radius: var(--border-radius-md);
  box-shadow: var(--shadow-light);
  overflow: hidden;
}

.cart-header {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  background-color: var(--bg-color);
  border-bottom: 1px solid var(--border-color);
  font-size: 14px;
  color: var(--text-secondary);
}

.cart-header .el-checkbox {
  width: 60px;
}

.header-info {
  flex: 1;
  padding-left: 20px;
}

.header-price {
  width: 120px;
  text-align: center;
}

.header-quantity {
  width: 120px;
  text-align: center;
}

.header-subtotal {
  width: 120px;
  text-align: center;
}

.header-action {
  width: 80px;
  text-align: center;
}

.cart-items {
  display: flex;
  flex-direction: column;
}

.cart-item {
  display: flex;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid var(--border-color);
  transition: background-color 0.2s;
}

.cart-item:hover {
  background-color: var(--bg-color);
}

.cart-item:last-child {
  border-bottom: none;
}

.cart-item .el-checkbox {
  width: 60px;
}

.item-image {
  width: 80px;
  height: 80px;
  border-radius: var(--border-radius-sm);
  overflow: hidden;
  background-color: var(--bg-color);
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.item-info {
  flex: 1;
  padding: 0 20px;
}

.item-name {
  font-size: 16px;
  color: var(--text-primary);
  margin-bottom: 8px;
  font-weight: 500;
}

.item-desc {
  font-size: 14px;
  color: var(--text-secondary);
}

.item-price {
  width: 120px;
  text-align: center;
  font-size: 16px;
  color: var(--danger-color);
  font-weight: 600;
}

.item-quantity {
  width: 120px;
  display: flex;
  justify-content: center;
}

.item-subtotal {
  width: 120px;
  text-align: center;
  font-size: 16px;
  color: var(--danger-color);
  font-weight: 600;
}

.item-action {
  width: 80px;
  text-align: center;
}

.cart-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background-color: var(--bg-white);
  border-top: 1px solid var(--border-color);
}

.footer-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.footer-right {
  display: flex;
  align-items: center;
  gap: 24px;
}

.selected-count {
  font-size: 14px;
  color: var(--text-secondary);
}

.selected-count em {
  font-style: normal;
  color: var(--danger-color);
  font-weight: 600;
  font-size: 18px;
  margin: 0 4px;
}

.total-price {
  font-size: 16px;
  color: var(--text-primary);
}

.total-price em {
  font-style: normal;
  color: var(--danger-color);
  font-weight: 600;
  font-size: 24px;
  margin-left: 4px;
}
</style>
