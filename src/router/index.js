import { createRouter, createWebHistory } from 'vue-router'
import { ElMessage } from 'element-plus'
import Login from '../views/Login.vue'
import Register from '../views/Register.vue'
import Home from '../views/Home.vue'
import Cart from '../views/Cart.vue'
import Profile from '../views/Profile.vue'
import Activity from '../views/Activity.vue'
import MyCoupons from '../views/MyCoupons.vue'
import Category from '../views/Category.vue'
import Search from '../views/Search.vue'
import ProductDetail from '../views/ProductDetail.vue'
import Reviews from '../views/Reviews.vue'
import AdminLayout from '../views/admin/AdminLayout.vue'
import UserManagement from '../views/admin/UserManagement.vue'
import CarouselManagement from '../views/admin/CarouselManagement.vue'
import ProductManagement from '../views/admin/ProductManagement.vue'
import CouponManagement from '../views/admin/CouponManagement.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home,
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
  },
  {
    path: '/cart',
    name: 'Cart',
    component: Cart,
    meta: { title: '购物车 - 电商平台', requiresAuth: true }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: Profile,
    meta: { title: '个人中心 - 电商平台', requiresAuth: true }
  },
  {
    path: '/activity',
    name: 'Activity',
    component: Activity,
    meta: { title: '活动中心 - 电商平台', requiresAuth: true }
  },
  {
    path: '/coupons',
    name: 'MyCoupons',
    component: MyCoupons,
    meta: { title: '我的优惠券 - 电商平台', requiresAuth: true }
  },
  {
    path: '/category',
    name: 'Category',
    component: Category,
    meta: { title: '商品分类 - 电商平台', requiresAuth: true }
  },
  {
    path: '/search',
    name: 'Search',
    component: Search,
    meta: { title: '搜索 - 电商平台', requiresAuth: true }
  },
  {
    path: '/product/:id',
    name: 'ProductDetail',
    component: ProductDetail,
    meta: { title: '商品详情 - 电商平台', requiresAuth: true }
  },
  {
    path: '/reviews',
    name: 'Reviews',
    component: Reviews,
    meta: { title: '用户评价 - 电商平台', requiresAuth: true }
  },
  {
    path: '/admin',
    name: 'Admin',
    component: AdminLayout,
    meta: { title: '后台管理 - 电商平台', requiresAuth: true, requiresAdmin: true },
    redirect: '/admin/user',
    children: [
      {
        path: 'user',
        name: 'UserManagement',
        component: UserManagement,
        meta: { title: '用户管理 - 电商平台', requiresAuth: true, requiresAdmin: true }
      },
      {
        path: 'carousel',
        name: 'CarouselManagement',
        component: CarouselManagement,
        meta: { title: '轮播图管理 - 电商平台', requiresAuth: true, requiresAdmin: true }
      },
      {
        path: 'product',
        name: 'ProductManagement',
        component: ProductManagement,
        meta: { title: '商品管理 - 电商平台', requiresAuth: true, requiresAdmin: true }
      },
      {
        path: 'coupon',
        name: 'CouponManagement',
        component: CouponManagement,
        meta: { title: '优惠券管理 - 电商平台', requiresAuth: true, requiresAdmin: true }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  document.title = to.meta.title || '电商平台'

  const isLoggedIn = !!localStorage.getItem('token')
  
  const getUserRole = () => {
    try {
      const userInfo = localStorage.getItem('userInfo')
      if (userInfo) {
        const user = JSON.parse(userInfo)
        return user.role || 'user'
      }
    } catch (error) {
      console.error('解析用户信息失败:', error)
    }
    return 'user'
  }
  
  const userRole = getUserRole()
  const isAdmin = userRole === 'admin'

  if (to.meta.requiresAuth && !isLoggedIn) {
    next({
      path: '/login',
      query: { redirect: to.fullPath }
    })
  } else if (to.meta.requiresAdmin && !isAdmin) {
    ElMessage.error('您没有权限访问后台管理系统')
    next('/')
  } else if (to.meta.guestOnly && isLoggedIn) {
    next('/')
  } else {
    next()
  }
})

export default router
