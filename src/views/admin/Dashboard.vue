<template>
  <div class="dashboard">
    <div class="dashboard-header">
      <h1>管理仪表盘</h1>
      <p>欢迎回来，{{ userStore.user?.nickname }}！</p>
    </div>
    
    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card card">
        <div class="stat-icon">
          <el-icon size="32"><User /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-number">{{ stats.totalUsers }}</div>
          <div class="stat-label">总用户数</div>
        </div>
      </div>
      
      <div class="stat-card card">
        <div class="stat-icon">
          <el-icon size="32"><Document /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-number">{{ stats.totalProblems }}</div>
          <div class="stat-label">题目总数 / {{ stats.totalCheckpoints }} 提交点</div>
        </div>
      </div>
      
      <div class="stat-card card">
        <div class="stat-icon">
          <el-icon size="32"><Star /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-number">{{ stats.totalSubmissions }}</div>
          <div class="stat-label">提交总数</div>
        </div>
      </div>
    </div>
    
    <!-- 待处理事项 -->
    <div class="pending-section">
      <div class="section-header">
        <h2>待处理事项</h2>
        <el-button type="primary" @click="refreshPending">刷新</el-button>
      </div>
      
      <div class="pending-grid">
        <div class="pending-card card">
          <div class="pending-header">
            <h3>待评分提交</h3>
            <el-badge :value="pendingScores.length" type="danger" />
          </div>
          <div class="pending-content">
            <p>有 {{ pendingScores.length }} 个提交等待评分</p>
            <el-button type="primary" size="small" @click="$router.push('/admin/scores')">
              去评分
            </el-button>
          </div>
        </div>
        
        <div class="pending-card card">
          <div class="pending-header">
            <h3>新注册用户</h3>
            <el-badge :value="newUsers.length" type="success" />
          </div>
          <div class="pending-content">
            <p>有 {{ newUsers.length }} 个新用户注册</p>
            <el-button type="primary" size="small" @click="$router.push('/admin/users')">
              查看用户
            </el-button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 最近活动 -->
    <div class="recent-section">
      <div class="section-header">
        <h2>最近活动</h2>
      </div>
      
      <div class="activity-list card">
        <div v-if="recentActivities.length === 0" class="empty-state">
          <el-icon class="empty-icon"><Document /></el-icon>
          <p class="empty-text">暂无最近活动</p>
        </div>
        
        <div v-else class="activity-item" v-for="activity in recentActivities" :key="activity.id">
          <div class="activity-icon">
            <el-icon><Bell /></el-icon>
          </div>
          <div class="activity-content">
            <p class="activity-text">{{ activity.description }}</p>
            <span class="activity-time">{{ formatTime(activity.created_at) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { User, FolderOpened, Document, Star, Bell } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import api from '@/utils/api'

const userStore = useUserStore()

const stats = ref({
  totalUsers: 0,
  totalProblems: 0,
  totalCheckpoints: 0,
  totalSubmissions: 0
})

const pendingScores = ref([])
const newUsers = ref([])
const recentActivities = ref([])

const loadStats = async () => {
  try {
    // 获取用户总数
    const usersResponse = await api.get('/api/admin/users', { params: { page: 1, page_size: 1 } })
    // 获取方向列表
    const directionsResponse = await api.get('/api/directions')
    // 获取题目列表
    const problemsResponse = await api.get('/api/problems')
    // 获取提交列表
    const submissionsResponse = await api.get('/api/admin/submissions', { params: { page: 1, page_size: 1 } })
    
    if (usersResponse.data.code === 0 && 
        directionsResponse.data.code === 0 && 
        problemsResponse.data.code === 0 && 
        submissionsResponse.data.code === 0) {
      
      // 计算提交点总数
      let checkpointsCount = 0
      if (problemsResponse.data.data) {
        const problems = problemsResponse.data.data
        for (const problem of problems) {
          if (problem.submission_points) {
            checkpointsCount += problem.submission_points.length
          }
        }
      }
      
      stats.value = {
        totalUsers: usersResponse.data.data?.total || 0,
        totalProblems: problemsResponse.data.data?.length || 0,
        totalCheckpoints: checkpointsCount,
        totalSubmissions: submissionsResponse.data.data?.total || 0
      }
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
    // 使用模拟数据作为后备
    stats.value = {
      totalUsers: 156,
      totalProblems: 24,
      totalCheckpoints: 72,
      totalSubmissions: 342
    }
    ElMessage.error('加载统计数据失败')
  }
}

const loadPendingScores = async () => {
  try {
    const response = await api.get('/api/admin/submissions/review')
    if (response.data.code === 0) {
      pendingScores.value = response.data.data || []
    }
  } catch (error) {
    console.error('加载待评分提交失败:', error)
  }
}

const loadNewUsers = async () => {
  try {
    const response = await api.get('/api/admin/users', {
      params: { page: 1, page_size: 10 }
    })
    if (response.data.code === 0) {
      newUsers.value = response.data.data?.users || []
    }
  } catch (error) {
    console.error('加载新用户失败:', error)
  }
}

const loadRecentActivities = async () => {
  try {
    // 模拟最近活动数据
    recentActivities.value = [
      {
        id: 1,
        description: '用户 "小明" 提交了题目 "实现一个简单的计算器"',
        created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString()
      },
      {
        id: 2,
        description: '新用户 "小红" 注册成功',
        created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString()
      },
      {
        id: 3,
        description: '管理员 "张三" 为题目 "Vue组件开发" 创建了新的提交点',
        created_at: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString()
      }
    ]
  } catch (error) {
    console.error('加载最近活动失败:', error)
  }
}

const refreshPending = async () => {
  await Promise.all([
    loadPendingScores(),
    loadNewUsers(),
    loadRecentActivities()
  ])
  ElMessage.success('数据已刷新')
}

const formatTime = (timeString) => {
  const now = new Date()
  const time = new Date(timeString)
  const diff = now - time
  
  if (diff < 1000 * 60) {
    return '刚刚'
  } else if (diff < 1000 * 60 * 60) {
    return `${Math.floor(diff / (1000 * 60))} 分钟前`
  } else if (diff < 1000 * 60 * 60 * 24) {
    return `${Math.floor(diff / (1000 * 60 * 60))} 小时前`
  } else {
    return `${Math.floor(diff / (1000 * 60 * 60 * 24))} 天前`
  }
}

onMounted(() => {
  loadStats()
  refreshPending()
})
</script>

<style lang="scss" scoped>
.dashboard {
  .dashboard-header {
    margin-bottom: 30px;
    
    h1 {
      font-size: 28px;
      font-weight: 600;
      color: #333;
      margin-bottom: 8px;
    }
    
    p {
      color: #666;
      font-size: 16px;
    }
  }
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 24px;
  
  .stat-icon {
    color: #667eea;
    margin-right: 20px;
  }
  
  .stat-content {
    .stat-number {
      font-size: 32px;
      font-weight: 700;
      color: #333;
      margin-bottom: 4px;
    }
    
    .stat-label {
      color: #666;
      font-size: 14px;
    }
  }
}

.pending-section, .recent-section {
  margin-bottom: 40px;
  
  .section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
    
    h2 {
      font-size: 20px;
      font-weight: 600;
      color: #333;
      margin: 0;
    }
  }
}

.pending-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.pending-card {
  padding: 20px;
  
  .pending-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
    
    h3 {
      font-size: 16px;
      font-weight: 600;
      color: #333;
      margin: 0;
    }
  }
  
  .pending-content {
    p {
      color: #666;
      margin-bottom: 12px;
    }
  }
}

.activity-list {
  padding: 20px;
}

.activity-item {
  display: flex;
  align-items: flex-start;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
  
  &:last-child {
    border-bottom: none;
  }
  
  .activity-icon {
    color: #667eea;
    margin-right: 12px;
    margin-top: 2px;
  }
  
  .activity-content {
    flex: 1;
    
    .activity-text {
      color: #333;
      margin-bottom: 4px;
      line-height: 1.5;
    }
    
    .activity-time {
      color: #999;
      font-size: 12px;
    }
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .pending-grid {
    grid-template-columns: 1fr;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}
</style>
