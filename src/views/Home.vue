<template>
  <div class="home-container">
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
    
    <!-- 主要内容 -->
    <main class="main-content">
      <!-- 欢迎区域 -->
      <section class="hero-section">
        <div class="hero-content">
          <div class="welcome-animation">
            <h1 class="hero-title animated-text">欢迎加入微光工作室</h1>
            <div class="subtitle-container">
              <p class="hero-subtitle">心有微光，不惧黑暗</p>
            </div>
          </div>
          
          <div class="hero-actions">
            <el-button 
              v-if="!userStore.isLoggedIn" 
              type="primary" 
              size="large" 
              class="gradient-btn"
              @click="$router.push('/register')"
            >
              立即加入
            </el-button>
            <el-button 
              v-if="userStore.isLoggedIn" 
              type="primary" 
              size="large" 
              class="gradient-btn"
              @click="$router.push('/submissions')"
            >
              立即提交
            </el-button>
          </div>
        </div>
      </section>
      
      <!-- 流程指引 -->
      <section class="process-section">
        <div class="container">
          <h2 class="section-title">提交流程</h2>
          <div class="process-steps">
            <div class="step-item">
              <div class="step-number">1</div>
              <div class="step-content">
                <h3>注册账号</h3>
                <p>填写个人信息，创建你的专属账号</p>
                <el-button type="primary" @click="$router.push('/register')">立即注册</el-button>
              </div>
            </div>
            
            <div class="step-arrow">→</div>
            
            <div class="step-item">
              <div class="step-number">2</div>
              <div class="step-content">
                <h3>选择方向</h3>
                <p>根据兴趣选择技术方向</p>
                <el-button type="primary" @click="$router.push('/problems')">查看方向</el-button>
              </div>
            </div>
            
            <div class="step-arrow">→</div>
            
            <div class="step-item">
              <div class="step-number">3</div>
              <div class="step-content">
                <h3>查看题目</h3>
                <p>访问题目网站查看题目</p>
                <el-button type="primary" @click="goToProblemSite">访问题目网站</el-button>
              </div>
            </div>
            
            <div class="step-arrow">→</div>
            
            <div class="step-item">
              <div class="step-number">4</div>
              <div class="step-content">
                <h3>提交答案或题解</h3>
                <p>在本平台提交答案或题解仓库链接</p>
                <el-button type="primary" @click="$router.push('/submissions')">提交答案或题解</el-button>
              </div>
            </div>
          </div>
        </div>
      </section>
      
    </main>
    
    <!-- 页脚 -->
    <footer class="footer">
      <div class="container">
        <p>&copy; 2024 微光工作室. All rights reserved.</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowDown, Trophy, Star, TrendCharts, User } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import api from '@/utils/api'

const router = useRouter()
const userStore = useUserStore()

const stats = ref({
  totalUsers: 0,
  totalProblems: 0,
  totalSubmissions: 0,
  totalDirections: 0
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

const goToProblemSite = () => {
  window.open('https://recruit.glimmer.org.cn/', '_blank')
}

const loadStats = async () => {
  try {
    // 这里可以添加获取统计信息的API调用
    // 暂时使用模拟数据
    stats.value = {
      totalUsers: 156,
      totalProblems: 24,
      totalSubmissions: 342,
      totalDirections: 4
    }
  } catch (error) {
    console.error('加载统计信息失败:', error)
  }
}

onMounted(() => {
  loadStats()
})
</script>

<style lang="scss" scoped>
.home-container {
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

.main-content {
  flex: 1;
}

.hero-section {
  padding: 80px 20px;
  text-align: center;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
}

.hero-content {
  max-width: 800px;
  margin: 0 auto;
}

.hero-title {
  font-size: 48px;
  font-weight: 700;
  color: white;
  margin-bottom: 20px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.welcome-animation {
  .animated-text {
    animation: fadeInUp 1s ease-out;
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.hero-subtitle {
  font-size: 20px;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 40px;
}

.hero-actions {
  .el-button {
    padding: 16px 32px;
    font-size: 18px;
    font-weight: 500;
  }
}

.process-section {
  padding: 80px 20px;
  background: white;
}

.process-steps {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 20px;
  margin-top: 40px;
}

.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 30px 20px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  min-width: 200px;
  
  &:hover {
    transform: translateY(-8px);
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
  }
  
  .step-number {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    background: linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    font-weight: 700;
    margin-bottom: 20px;
  }
  
  .step-content {
    h3 {
      font-size: 20px;
      font-weight: 600;
      color: #333;
      margin-bottom: 12px;
    }
    
    p {
      color: #666;
      margin-bottom: 20px;
      line-height: 1.6;
    }
  }
}

.step-arrow {
  font-size: 24px;
  color: #4f46e5;
  font-weight: bold;
}

.features-section {
  padding: 80px 20px;
  background: white;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
}

.section-title {
  text-align: center;
  font-size: 36px;
  font-weight: 600;
  color: #333;
  margin-bottom: 60px;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 30px;
}

.feature-card {
  text-align: center;
  padding: 40px 30px;
  
  .feature-icon {
    color: #667eea;
    margin-bottom: 20px;
  }
  
  h3 {
    font-size: 20px;
    font-weight: 600;
    color: #333;
    margin-bottom: 16px;
  }
  
  p {
    color: #666;
    line-height: 1.6;
  }
}

.stats-section {
  padding: 60px 20px;
  background: linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 40px;
}

.stat-item {
  text-align: center;
  color: white;
  
  .stat-number {
    font-size: 48px;
    font-weight: 700;
    margin-bottom: 8px;
  }
  
  .stat-label {
    font-size: 16px;
    opacity: 0.9;
  }
}

.footer {
  background: #333;
  color: white;
  text-align: center;
  padding: 20px;
  
  p {
    margin: 0;
    opacity: 0.8;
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
  
  .hero-title {
    font-size: 36px;
  }
  
  .hero-subtitle {
    font-size: 18px;
  }
  
  .section-title {
    font-size: 28px;
  }
  
  .features-grid {
    grid-template-columns: 1fr;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
