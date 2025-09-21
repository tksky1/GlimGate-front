import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/',
    redirect: '/home'
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('@/views/Home.vue'),
    meta: { title: '首页' }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/Login.vue'),
    meta: { title: '登录', hideForAuth: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/auth/Register.vue'),
    meta: { title: '注册', hideForAuth: true }
  },
  {
    path: '/problems',
    name: 'Problems',
    component: () => import('@/views/problems/ProblemList.vue'),
    meta: { title: '题目列表', requiresAuth: true }
  },
  {
    path: '/problems/:id',
    name: 'ProblemDetail',
    component: () => import('@/views/problems/ProblemDetail.vue'),
    meta: { title: '题目详情', requiresAuth: true }
  },
  {
    path: '/submissions',
    name: 'Submissions',
    component: () => import('@/views/submissions/SubmissionList.vue'),
    meta: { title: '我的提交', requiresAuth: true }
  },
  {
    path: '/ranking',
    name: 'Ranking',
    component: () => import('@/views/ranking/Ranking.vue'),
    meta: { title: '排行榜' }
  },
  {
    path: '/admin',
    name: 'Admin',
    component: () => import('@/views/admin/AdminLayout.vue'),
    meta: { title: '管理员面板', requiresAuth: true, requiresAdmin: true },
    children: [
      {
        path: '',
        redirect: '/admin/dashboard'
      },
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: () => import('@/views/admin/Dashboard.vue'),
        meta: { title: '管理面板' }
      },
      {
        path: 'users',
        name: 'AdminUsers',
        component: () => import('@/views/admin/UserManagement.vue'),
        meta: { title: '用户管理' }
      },
      {
        path: 'directions',
        name: 'AdminDirections',
        component: () => import('@/views/admin/DirectionManagement.vue'),
        meta: { title: '方向管理' }
      },
      {
        path: 'problems',
        name: 'AdminProblems',
        component: () => import('@/views/admin/ProblemManagement.vue'),
        meta: { title: '题目管理' }
      },
      {
        path: 'scores',
        name: 'AdminScores',
        component: () => import('@/views/admin/ScoreManagement.vue'),
        meta: { title: '评分管理' }
      }
    ]
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('@/views/user/Profile.vue'),
    meta: { title: '个人资料', requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  // 设置页面标题
  document.title = to.meta.title ? `${to.meta.title} - 微光工作室` : '微光工作室'
  
  // 检查是否需要登录
  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    next('/login')
    return
  }
  
  // 检查是否需要管理员权限
  if (to.meta.requiresAdmin && !userStore.isAdmin) {
    next('/home')
    return
  }
  
  // 已登录用户访问登录/注册页面时重定向到首页
  if (to.meta.hideForAuth && userStore.isLoggedIn) {
    next('/home')
    return
  }
  
  next()
})

export default router
