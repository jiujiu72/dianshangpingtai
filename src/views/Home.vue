<template>
  <div class="home-container">
    <div class="home-content">
      <el-icon :size="64" color="#409eff">
        <ShoppingCart />
      </el-icon>
      <h1>电商平台</h1>
      <p>首页（开发中）</p>
      <div class="home-actions">
        <el-button type="primary" size="large" @click="handleLogout">
          退出登录
        </el-button>
        <router-link to="/login">
          <el-button size="large">
            返回登录
          </el-button>
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ShoppingCart } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()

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
</script>

<style scoped>
.home-container {
  width: 100%;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.home-content {
  text-align: center;
  padding: 40px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}

.home-content h1 {
  font-size: 32px;
  color: #303133;
  margin: 20px 0 10px;
}

.home-content p {
  font-size: 16px;
  color: #909399;
  margin-bottom: 30px;
}

.home-actions {
  display: flex;
  gap: 16px;
  justify-content: center;
}
</style>
