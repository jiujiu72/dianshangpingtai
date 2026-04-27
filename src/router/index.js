import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/Login.vue'
import Register from '../views/Register.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: {
      template: '<div style="display:flex;justify-content:center;align-items:center;height:100vh;font-size:24px;color:#409eff;">首页（开发中）<br/><router-link to="/login">前往登录</router-link></div>'
    },
    meta: { title: '首页 - 电商平台', requiresAuth: true }
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { title: '登录 - 电商平台', guestOnly: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: Register,
    meta: { title: '注册 - 电商平台', guestOnly: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  document.title = to.meta.title || '电商平台'
  next()
})

export default router
