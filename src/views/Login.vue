<template>
  <div class="page-container">
    <div class="form-card">
      <div class="form-card-header">
        <h1>
          <el-icon :size="28" color="#409eff">
            <ShoppingCart />
          </el-icon>
          电商平台
        </h1>
        <el-tag 
          :type="loginType === 'user' ? 'primary' : 'danger'" 
          size="large"
          class="login-type-tag"
        >
          {{ loginType === 'user' ? '用户端登录' : '管理员端登录' }}
        </el-tag>
        <p>欢迎回来，请登录您的账号</p>
      </div>

      <div class="login-type-switcher">
        <el-radio-group v-model="loginType" size="large">
          <el-radio-button value="user">
            <el-icon><User /></el-icon>
            用户登录
          </el-radio-button>
          <el-radio-button value="admin">
            <el-icon><Setting /></el-icon>
            管理员登录
          </el-radio-button>
        </el-radio-group>
      </div>

      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="loginRules"
        class="login-form"
      >
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="请输入用户名或邮箱"
            prefix-icon="User"
            size="large"
            :disabled="loading"
          />
        </el-form-item>

        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            prefix-icon="Lock"
            size="large"
            show-password
            :disabled="loading"
            @keyup.enter="handleLogin"
          />
        </el-form-item>

        <div class="remember-forgot">
          <el-checkbox v-model="loginForm.rememberMe" :disabled="loading">
            记住密码
          </el-checkbox>
          <router-link to="/register" class="forgot-password">
            忘记密码？
          </router-link>
        </div>

        <el-form-item>
          <el-button
            type="primary"
            size="large"
            :loading="loading"
            @click="handleLogin"
          >
            登 录
          </el-button>
        </el-form-item>
      </el-form>

      <div class="form-card-footer">
        <span>还没有账号？</span>
        <router-link to="/register">立即注册</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ShoppingCart, User, Setting } from '@element-plus/icons-vue'
import { userApi } from '../api/user'

const router = useRouter()
const route = useRoute()
const loginFormRef = ref(null)
const loading = ref(false)

const loginType = ref('user')

const loginForm = reactive({
  username: '',
  password: '',
  rememberMe: false
})

const validateUsername = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入用户名或邮箱'))
  } else if (value.length < 2) {
    callback(new Error('用户名至少2个字符'))
  } else {
    callback()
  }
}

const validatePassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入密码'))
  } else if (value.length < 6) {
    callback(new Error('密码至少6个字符'))
  } else {
    callback()
  }
}

const loginRules = reactive({
  username: [
    { required: true, validator: validateUsername, trigger: 'blur' }
  ],
  password: [
    { required: true, validator: validatePassword, trigger: 'blur' }
  ]
})

const handleLogin = async () => {
  if (!loginFormRef.value) return

  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        const data = {
          username: loginForm.username,
          password: loginForm.password,
          loginType: loginType.value
        }

        console.log('登录API预留接口', data)

        ElMessage.success(`登录成功 - ${loginType.value === 'user' ? '用户端' : '管理员端'}`)
        
        const mockToken = 'mock_token_' + Date.now()
        localStorage.setItem('token', mockToken)
        localStorage.setItem('userInfo', JSON.stringify({
          username: loginForm.username,
          userId: 1,
          role: loginType.value
        }))

        if (loginForm.rememberMe) {
          localStorage.setItem('savedUsername', loginForm.username)
          localStorage.setItem('savedPassword', loginForm.password)
          localStorage.setItem('savedLoginType', loginType.value)
        } else {
          localStorage.removeItem('savedUsername')
          localStorage.removeItem('savedPassword')
          localStorage.removeItem('savedLoginType')
        }

        let redirect = route.query.redirect || '/'
        if (loginType.value === 'admin' && redirect === '/') {
          redirect = '/admin'
        }
        router.push(redirect)
      } catch (error) {
        console.error('登录失败:', error)
        ElMessage.error(error.message || '登录失败，请稍后重试')
      } finally {
        loading.value = false
      }
    }
  })
}

onMounted(() => {
  const savedUsername = localStorage.getItem('savedUsername')
  const savedPassword = localStorage.getItem('savedPassword')
  const savedLoginType = localStorage.getItem('savedLoginType')
  if (savedUsername && savedPassword) {
    loginForm.username = savedUsername
    loginForm.password = savedPassword
    loginForm.rememberMe = true
  }
  if (savedLoginType) {
    loginType.value = savedLoginType
  }
})
</script>
