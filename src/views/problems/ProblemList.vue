<template>
  <div class="problem-list">
    <!-- 导航栏 -->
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
    
    <div class="page-content">
      <div class="page-header">
        <h1>题目列表</h1>
        <p>选择你感兴趣的技术方向，开始挑战吧！</p>
      </div>
    
    <!-- 方向筛选 -->
    <div class="direction-filter card">
      <div class="filter-header">
        <h3>技术方向</h3>
      </div>
      <div class="direction-tabs">
        <el-button
          :type="selectedDirection === null ? 'primary' : ''"
          @click="selectDirection(null)"
        >
          全部
        </el-button>
        <el-button
          v-for="direction in directions"
          :key="direction.id"
          :type="selectedDirection === direction.id ? 'primary' : ''"
          @click="selectDirection(direction.id)"
        >
          {{ direction.name }}
        </el-button>
      </div>
    </div>
    
    <!-- 题目列表 -->
    <div class="problems-grid">
      <div
        v-for="problem in problems"
        :key="problem.id"
        class="problem-card card card-hover"
        @click="goToProblem(problem.id)"
      >
        <div class="problem-header">
          <h3 class="problem-title">{{ problem.title }}</h3>
          <el-tag type="info" size="small">{{ problem.direction?.name }}</el-tag>
        </div>
        
        <div class="problem-description">
          <p>{{ problem.description }}</p>
        </div>
        
        <div class="problem-meta">
          <div class="meta-item">
            <el-icon><Document /></el-icon>
            <span>{{ problem.submission_points?.length || 0 }} 个提交点</span>
          </div>
          <div class="meta-item">
            <el-icon><Star /></el-icon>
            <span>{{ problem.submissions?.length || 0 }} 次提交</span>
          </div>
        </div>
        
        <div class="problem-actions">
          <el-button type="primary" size="small">
            查看详情
          </el-button>
        </div>
      </div>
    </div>
    
    <!-- 空状态 -->
    <div v-if="problems.length === 0 && !loading" class="empty-state">
      <el-icon class="empty-icon"><Document /></el-icon>
      <p class="empty-text">暂无题目</p>
    </div>
    
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <el-icon class="is-loading"><Loading /></el-icon>
      <span>加载中...</span>
    </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Document, Star, Loading, ArrowDown } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import api from '@/utils/api'

const router = useRouter()
const userStore = useUserStore()

const loading = ref(false)
const directions = ref([])
const problems = ref([])
const selectedDirection = ref(null)

const loadDirections = async () => {
  try {
    const response = await api.get('/api/directions')
    if (response.data.code === 0) {
      directions.value = response.data.data || []
    }
  } catch (error) {
    ElMessage.error('加载技术方向失败')
  }
}

const loadProblems = async () => {
  loading.value = true
  
  try {
    const params = selectedDirection.value ? { direction_id: selectedDirection.value } : {}
    const response = await api.get('/api/problems', { params })
    
    if (response.data.code === 0) {
      problems.value = response.data.data || []
    } else {
      ElMessage.error(response.data.msg)
    }
  } catch (error) {
    ElMessage.error('加载题目列表失败')
  } finally {
    loading.value = false
  }
}

const selectDirection = (directionId) => {
  selectedDirection.value = directionId
  loadProblems()
}

const goToProblem = (problemId) => {
  router.push(`/problems/${problemId}`)
}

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

onMounted(() => {
  loadDirections()
  loadProblems()
})
</script>

<style lang="scss" scoped>
.problem-list {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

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
      color: #667eea;
    }
    
    &.router-link-active {
      color: #667eea;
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

.page-content {
  flex: 1;
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  width: 100%;
}

.problem-list {
  .page-header {
    text-align: center;
    margin-bottom: 30px;
    
    h1 {
      font-size: 28px;
      font-weight: 600;
      color: white;
      margin-bottom: 8px;
    }
    
    p {
      color: rgba(255, 255, 255, 0.9);
      font-size: 16px;
    }
  }
  
  .direction-filter {
    margin-bottom: 30px;
    padding: 20px;
    
    .filter-header {
      margin-bottom: 16px;
      
      h3 {
        font-size: 18px;
        font-weight: 600;
        color: #333;
        margin: 0;
      }
    }
    
    .direction-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }
  }
  
  .problems-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
    gap: 20px;
  }
  
  .problem-card {
    padding: 24px;
    cursor: pointer;
    transition: all 0.3s ease;
    
    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
    }
    
    .problem-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
      
      .problem-title {
        font-size: 18px;
        font-weight: 600;
        color: #333;
        margin: 0;
        flex: 1;
        margin-right: 12px;
      }
    }
    
    .problem-description {
      margin-bottom: 20px;
      
      p {
        color: #666;
        line-height: 1.6;
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
    }
    
    .problem-meta {
      display: flex;
      gap: 20px;
      margin-bottom: 20px;
      
      .meta-item {
        display: flex;
        align-items: center;
        gap: 6px;
        color: #666;
        font-size: 14px;
        
        .el-icon {
          color: #667eea;
        }
      }
    }
    
    .problem-actions {
      display: flex;
      justify-content: flex-end;
    }
  }
}

@media (max-width: 768px) {
  .problem-list {
    .problems-grid {
      grid-template-columns: 1fr;
    }
    
    .direction-tabs {
      justify-content: center;
    }
  }
}
</style>
