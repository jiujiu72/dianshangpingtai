<template>
  <div class="page-container">
    <div class="form-card">
      <div class="form-card-header">
        <h1 class="register-header">
          <el-icon :size="28" color="#409eff" class="icon-user">
            <User />
          </el-icon>
          <el-icon :size="16" color="#409eff" class="icon-plus">
            <Plus />
          </el-icon>
          账号注册
        </h1>
        <p>创建您的电商平台账号</p>
      </div>

      <el-form
        ref="registerFormRef"
        :model="registerForm"
        :rules="registerRules"
        class="register-form"
      >
        <el-form-item prop="username">
          <el-input
            v-model="registerForm.username"
            placeholder="请输入用户名（2-20个字符）"
            prefix-icon="User"
            size="large"
            :disabled="loading"
          />
        </el-form-item>

        <el-form-item prop="email">
          <el-input
            v-model="registerForm.email"
            placeholder="请输入邮箱地址"
            prefix-icon="Message"
            size="large"
            :disabled="loading"
          />
        </el-form-item>

        <el-form-item prop="code">
          <div class="code-input-group">
            <el-input
              v-model="registerForm.code"
              placeholder="请输入验证码"
              prefix-icon="Key"
              size="large"
              :disabled="loading"
            />
            <el-button
              type="primary"
              size="large"
              :disabled="codeDisabled || loading"
              @click="sendCode"
            >
              {{ codeText }}
            </el-button>
          </div>
        </el-form-item>

        <el-form-item prop="password">
          <el-input
            v-model="registerForm.password"
            type="password"
            placeholder="请输入密码（6-20个字符）"
            prefix-icon="Lock"
            size="large"
            show-password
            :disabled="loading"
            @input="checkPasswordStrength"
          />
          <div class="password-strength" v-if="registerForm.password">
            <span :style="{ color: strengthColor }">密码强度：{{ strengthText }}</span>
            <div class="strength-bar">
              <span class="strength-item" :class="strengthClass[0]"></span>
              <span class="strength-item" :class="strengthClass[1]"></span>
              <span class="strength-item" :class="strengthClass[2]"></span>
            </div>
          </div>
        </el-form-item>

        <el-form-item prop="confirmPassword">
          <el-input
            v-model="registerForm.confirmPassword"
            type="password"
            placeholder="请再次输入密码"
            prefix-icon="Lock"
            size="large"
            show-password
            :disabled="loading"
          />
        </el-form-item>

        <el-form-item prop="agreement">
          <el-checkbox v-model="registerForm.agreement" :disabled="loading">
            <span class="agreement">
              我已阅读并同意
              <a href="javascript:void(0)">《用户协议》</a>
              和
              <a href="javascript:void(0)">《隐私政策》</a>
            </span>
          </el-checkbox>
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            size="large"
            :loading="loading"
            @click="handleRegister"
          >
            注 册
          </el-button>
        </el-form-item>
      </el-form>

      <div class="form-card-footer">
        <span>已有账号？</span>
        <router-link to="/login">立即登录</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Plus } from '@element-plus/icons-vue'
import { userApi } from '../api/user'

const router = useRouter()
const registerFormRef = ref(null)
const loading = ref(false)
const codeCountdown = ref(0)
const codeTimer = ref(null)

const registerForm = reactive({
  username: '',
  email: '',
  code: '',
  password: '',
  confirmPassword: '',
  agreement: false
})

const codeText = computed(() => {
  if (codeCountdown.value > 0) {
    return `${codeCountdown.value}s 后重发`
  }
  return '获取验证码'
})

const codeDisabled = computed(() => {
  return codeCountdown.value > 0
})

const strengthLevel = computed(() => {
  const pwd = registerForm.password
  if (!pwd) return 0
  let level = 0
  if (pwd.length >= 6) level++
  if (/[A-Z]/.test(pwd)) level++
  if (/[a-z]/.test(pwd)) level++
  if (/[0-9]/.test(pwd)) level++
  if (/[^A-Za-z0-9]/.test(pwd)) level++
  
  if (level <= 2) return 1
  if (level <= 3) return 2
  return 3
})

const strengthText = computed(() => {
  const texts = ['', '弱', '中', '强']
  return texts[strengthLevel.value] || ''
})

const strengthColor = computed(() => {
  const colors = ['', '#f56c6c', '#e6a23c', '#67c23a']
  return colors[strengthLevel.value] || ''
})

const strengthClass = computed(() => {
  const classes = ['', 'weak', 'medium', 'strong']
  const level = strengthLevel.value
  return [
    level >= 1 ? classes[level] : '',
    level >= 2 ? classes[level] : '',
    level >= 3 ? classes[level] : ''
  ]
})

const validateUsername = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入用户名'))
  } else if (value.length < 2) {
    callback(new Error('用户名至少2个字符'))
  } else if (value.length > 20) {
    callback(new Error('用户名最多20个字符'))
  } else if (!/^[a-zA-Z0-9_\u4e00-\u9fa5]+$/.test(value)) {
    callback(new Error('用户名只能包含字母、数字、下划线和中文'))
  } else {
    callback()
  }
}

const validateEmail = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入邮箱地址'))
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    callback(new Error('请输入正确的邮箱格式'))
  } else {
    callback()
  }
}

const validateCode = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入验证码'))
  } else if (value.length !== 6) {
    callback(new Error('验证码为6位数字'))
  } else {
    callback()
  }
}

const validatePassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入密码'))
  } else if (value.length < 6) {
    callback(new Error('密码至少6个字符'))
  } else if (value.length > 20) {
    callback(new Error('密码最多20个字符'))
  } else if (/\s/.test(value)) {
    callback(new Error('密码不能包含空格'))
  } else {
    callback()
  }
}

const validateConfirmPassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请再次输入密码'))
  } else if (value !== registerForm.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const validateAgreement = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请同意用户协议和隐私政策'))
  } else {
    callback()
  }
}

const registerRules = reactive({
  username: [
    { required: true, validator: validateUsername, trigger: 'blur' }
  ],
  email: [
    { required: true, validator: validateEmail, trigger: 'blur' }
  ],
  code: [
    { required: true, validator: validateCode, trigger: 'blur' }
  ],
  password: [
    { required: true, validator: validatePassword, trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, validator: validateConfirmPassword, trigger: 'blur' }
  ],
  agreement: [
    { required: true, validator: validateAgreement, trigger: 'change' }
  ]
})

const checkPasswordStrength = () => {
}

const sendCode = async () => {
  if (!registerForm.email) {
    ElMessage.warning('请先输入邮箱地址')
    return
  }
  
  const emailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailReg.test(registerForm.email)) {
    ElMessage.warning('请输入正确的邮箱格式')
    return
  }

  try {
    console.log('发送验证码API预留接口', { email: registerForm.email })
    ElMessage.success('验证码已发送到您的邮箱')
    
    codeCountdown.value = 60
    codeTimer.value = setInterval(() => {
      codeCountdown.value--
      if (codeCountdown.value <= 0) {
        clearInterval(codeTimer.value)
        codeTimer.value = null
      }
    }, 1000)
  } catch (error) {
    console.error('发送验证码失败:', error)
    ElMessage.error(error.message || '发送验证码失败')
  }
}

const handleRegister = async () => {
  if (!registerFormRef.value) return

  await registerFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        const data = {
          username: registerForm.username,
          email: registerForm.email,
          code: registerForm.code,
          password: registerForm.password
        }

        console.log('注册API预留接口', data)

        ElMessage.success('注册成功，请登录')
        router.push('/login')
      } catch (error) {
        console.error('注册失败:', error)
        ElMessage.error(error.message || '注册失败，请稍后重试')
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style scoped>
.register-header {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.icon-user {
  position: relative;
}

.icon-plus {
  position: absolute;
  right: -8px;
  bottom: 2px;
  background: white;
  border-radius: 50%;
  padding: 2px;
}
</style>
