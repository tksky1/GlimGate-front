import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/utils/api'

export const useUserStore = defineStore('user', () => {
  const user = ref(null)
  const token = ref(localStorage.getItem('token') || '')
  
  const isLoggedIn = computed(() => !!token.value && !!user.value)
  const isAdmin = computed(() => user.value?.is_admin || false)
  
  // 登录
  const login = async (username, password) => {
    try {
      const response = await api.post('/api/auth/login', {
        username,
        password
      })
      
      if (response.data.code === 0) {
        const { token: newToken, user: userData } = response.data.data
        token.value = newToken
        user.value = userData
        
        localStorage.setItem('token', newToken)
        api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`
        
        return { success: true }
      } else {
        return { success: false, message: response.data.msg }
      }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.msg || '登录失败，请检查网络连接' 
      }
    }
  }
  
  // 注册
  const register = async (userData) => {
    try {
      const response = await api.post('/api/auth/register', userData)
      
      if (response.data.code === 0) {
        return { success: true, message: '注册成功，请登录' }
      } else {
        return { success: false, message: response.data.msg }
      }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.msg || '注册失败，请检查网络连接' 
      }
    }
  }
  
  // 登出
  const logout = () => {
    token.value = ''
    user.value = null
    localStorage.removeItem('token')
    delete api.defaults.headers.common['Authorization']
  }
  
  // 检查认证状态
  const checkAuth = async () => {
    if (!token.value) return
    
    try {
      api.defaults.headers.common['Authorization'] = `Bearer ${token.value}`
      const response = await api.get('/api/user/profile')
      
      if (response.data.code === 0) {
        user.value = response.data.data
      } else {
        logout()
      }
    } catch (error) {
      // 只有在网络错误或服务器错误时才登出，401错误由拦截器处理
      if (error.response?.status !== 401) {
        logout()
      }
    }
  }
  
  // 更新用户信息
  const updateProfile = async (userData) => {
    try {
      const response = await api.put(`/api/admin/users/${user.value.id}`, userData)
      
      if (response.data.code === 0) {
        user.value = response.data.data
        return { success: true, message: '更新成功' }
      } else {
        return { success: false, message: response.data.msg }
      }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.msg || '更新失败' 
      }
    }
  }
  
  return {
    user,
    token,
    isLoggedIn,
    isAdmin,
    login,
    register,
    logout,
    checkAuth,
    updateProfile
  }
})
