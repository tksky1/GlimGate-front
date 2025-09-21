<template>
  <nav class="navbar">
    <div class="nav-content">
      <div class="nav-brand">
        <h1>微光工作室</h1>
        <p>GlimGate招新门户</p>
      </div>
      
      <div class="nav-menu">
        <router-link to="/home" class="nav-item">首页</router-link>
        <router-link to="/ranking" class="nav-item">排行榜</router-link>
        <router-link v-if="userStore.isLoggedIn" to="/problems" class="nav-item">题目列表</router-link>
        <router-link v-if="userStore.isLoggedIn" to="/submissions" class="nav-item">我的提交</router-link>
        <router-link v-if="userStore.isAdmin" to="/admin" class="nav-item">管理面板</router-link>
      </div>
      
      <div class="nav-actions">
        <template v-if="userStore.isLoggedIn">
          <el-dropdown @command="handleUserAction">
            <span class="user-info">
              <el-avatar :size="32" :src="userStore.user?.avatar">
                {{ userStore.user?.nickname?.charAt(0) }}
              </el-avatar>
              <span class="username">{{ userStore.user?.nickname }}</span>
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人资料</el-dropdown-item>
                <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
        <template v-else>
          <el-button type="primary" @click="$router.push('/login')">登录</el-button>
          <el-button @click="$router.push('/register')">注册</el-button>
        </template>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowDown } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

const handleUserAction = (command) => {
  switch (command) {
    case 'profile':
      router.push('/profile')
      break
    case 'logout':
      userStore.logout()
      ElMessage.success('已退出登录')
      router.push('/home')
      break
  }
}
</script>

<style lang="scss" scoped>
.navbar {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.nav-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 70px;
}

.nav-brand {
  h1 {
    font-size: 24px;
    font-weight: 600;
    color: #333;
    margin: 0;
  }
  
  p {
    font-size: 12px;
    color: #666;
    margin: 0;
  }
}

.nav-menu {
  display: flex;
  gap: 30px;
  
  .nav-item {
    color: #333;
    text-decoration: none;
    font-weight: 500;
    transition: color 0.3s ease;
    
    &:hover {
      color: #4f46e5;
    }
    
    &.router-link-active {
      color: #4f46e5;
    }
  }
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 8px;
  transition: background-color 0.3s ease;
  
  &:hover {
    background-color: #f5f7fa;
  }
  
  .username {
    font-weight: 500;
    color: #333;
  }
}

@media (max-width: 768px) {
  .nav-content {
    flex-direction: column;
    height: auto;
    padding: 20px;
    gap: 20px;
  }
  
  .nav-menu {
    gap: 20px;
  }
}
</style>
