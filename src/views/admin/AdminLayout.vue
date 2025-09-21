<template>
  <div class="admin-layout">
    <!-- 侧边栏 -->
    <aside class="sidebar">
      <div class="sidebar-header">
        <h2>管理面板</h2>
      </div>
      
      <nav class="sidebar-nav">
        <router-link to="/admin/dashboard" class="nav-item">
          <el-icon><DataBoard /></el-icon>
          <span>仪表盘</span>
        </router-link>
        
        <router-link to="/admin/users" class="nav-item">
          <el-icon><User /></el-icon>
          <span>用户管理</span>
        </router-link>
        
        <router-link to="/admin/directions" class="nav-item">
          <el-icon><FolderOpened /></el-icon>
          <span>方向管理</span>
        </router-link>
        
        <router-link to="/admin/problems" class="nav-item">
          <el-icon><Document /></el-icon>
          <span>题目管理</span>
        </router-link>
        
        <router-link to="/admin/scores" class="nav-item">
          <el-icon><Star /></el-icon>
          <span>评分管理</span>
        </router-link>
      </nav>
      
      <div class="sidebar-footer">
        <el-button type="text" @click="goHome">
          <el-icon><House /></el-icon>
          <span>返回首页</span>
        </el-button>
      </div>
    </aside>
    
    <!-- 主内容区 -->
    <main class="main-content">
      <!-- 顶部导航 -->
      <header class="top-header">
        <div class="header-left">
          <h1>{{ currentPageTitle }}</h1>
        </div>
        
        <div class="header-right">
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
        </div>
      </header>
      
      <!-- 页面内容 -->
      <div class="page-content">
        <router-view />
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { 
  DataBoard, 
  User, 
  FolderOpened, 
  Document, 
  Star, 
  House, 
  ArrowDown 
} from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const currentPageTitle = computed(() => {
  return route.meta.title || '管理面板'
})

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

const goHome = () => {
  router.push('/home')
}
</script>

<style lang="scss" scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  background: #f5f7fa;
}

.sidebar {
  width: 250px;
  background: white;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  padding: 24px 20px;
  border-bottom: 1px solid #ebeef5;
  
  h2 {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    color: #333;
  }
}

.sidebar-nav {
  flex: 1;
  padding: 20px 0;
  
  .nav-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 20px;
    color: #666;
    text-decoration: none;
    transition: all 0.3s ease;
    
    &:hover {
      background: #f5f7fa;
      color: #667eea;
    }
    
    &.router-link-active {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      
      .el-icon {
        color: white;
      }
    }
    
    .el-icon {
      font-size: 18px;
    }
    
    span {
      font-weight: 500;
    }
  }
}

.sidebar-footer {
  padding: 20px;
  border-top: 1px solid #ebeef5;
  
  .el-button {
    width: 100%;
    justify-content: flex-start;
    gap: 8px;
    color: #666;
    
    &:hover {
      color: #667eea;
    }
  }
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.top-header {
  background: white;
  padding: 0 30px;
  height: 70px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  
  .header-left {
    h1 {
      margin: 0;
      font-size: 24px;
      font-weight: 600;
      color: #333;
    }
  }
  
  .header-right {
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
  }
}

.page-content {
  flex: 1;
  padding: 30px;
  overflow-y: auto;
}

@media (max-width: 768px) {
  .admin-layout {
    flex-direction: column;
  }
  
  .sidebar {
    width: 100%;
    height: auto;
  }
  
  .sidebar-nav {
    display: flex;
    overflow-x: auto;
    padding: 10px 0;
    
    .nav-item {
      white-space: nowrap;
      min-width: 120px;
    }
  }
  
  .page-content {
    padding: 20px;
  }
}
</style>
