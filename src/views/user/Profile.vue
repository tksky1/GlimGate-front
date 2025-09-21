<template>
  <div class="profile">
    <NavBar />
    <div class="page-content">
      <div class="page-header">
        <h1>个人资料</h1>
        <p>管理你的个人信息</p>
      </div>
    
    <div class="profile-content">
      <!-- 个人信息卡片 -->
      <div class="profile-card card">
        <div class="card-header">
          <h2>基本信息</h2>
          <el-button type="primary" @click="showEditDialog = true">
            <el-icon><Edit /></el-icon>
            编辑资料
          </el-button>
        </div>
        
        <div class="profile-info">
          <div class="info-item">
            <label>用户名</label>
            <span>{{ userStore.user?.username }}</span>
          </div>
          
          <div class="info-item">
            <label>昵称</label>
            <span>{{ userStore.user?.nickname }}</span>
          </div>
          
          <div class="info-item">
            <label>真实姓名</label>
            <span>{{ userStore.user?.real_name }}</span>
          </div>
          
          <div class="info-item">
            <label>学号</label>
            <span>{{ userStore.user?.student_id }}</span>
          </div>
          
          <div class="info-item">
            <label>学院</label>
            <span>{{ userStore.user?.college }}</span>
          </div>
          
          <div class="info-item">
            <label>QQ</label>
            <span>{{ userStore.user?.qq }}</span>
          </div>
          
          <div class="info-item">
            <label>邮箱</label>
            <span>{{ userStore.user?.email || '未设置' }}</span>
          </div>
          
          <div class="info-item">
            <label>用户类型</label>
            <el-tag :type="userStore.user?.is_admin ? 'danger' : 'success'">
              {{ userStore.user?.is_admin ? '管理员' : '普通用户' }}
            </el-tag>
          </div>
          
          <div class="info-item">
            <label>注册时间</label>
            <span>{{ formatDate(userStore.user?.created_at) }}</span>
          </div>
        </div>
      </div>
      

      
      <!-- 最近提交 -->
      <div class="recent-submissions card">
        <div class="card-header">
          <h2>最近提交</h2>
          <el-button type="text" @click="$router.push('/submissions')">
            查看全部
          </el-button>
        </div>
        
        <div v-if="recentSubmissions.length === 0" class="empty-state">
          <el-icon class="empty-icon"><Document /></el-icon>
          <p class="empty-text">暂无提交记录</p>
          <el-button type="primary" @click="$router.push('/problems')">
            去提交题目
          </el-button>
        </div>
        
        <div v-else class="submissions-list">
          <div
            v-for="submission in recentSubmissions"
            :key="submission.id"
            class="submission-item"
          >
            <div class="submission-header">
              <h4>{{ submission.problem?.title }}</h4>
              <el-tag :type="submission.scores?.length > 0 ? 'success' : 'warning'" size="small">
                {{ submission.scores?.length > 0 ? '已评分' : '待评分' }}
              </el-tag>
            </div>
            
            <div class="submission-info">
              <span class="submission-point">{{ submission.submission_point?.name }}</span>
              <span class="submission-time">{{ formatDate(submission.created_at) }}</span>
            </div>
            
            <div v-if="submission.scores?.length > 0" class="submission-score">
              <span class="score-label">得分：</span>
              <span class="score-value">{{ submission.scores[0].score }} / {{ submission.submission_point?.max_score }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 编辑资料对话框 -->
    <el-dialog
      v-model="showEditDialog"
      title="编辑个人资料"
      width="600px"
    >
      <el-form
        ref="editFormRef"
        :model="editForm"
        :rules="editRules"
        label-width="100px"
      >
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="editForm.nickname" />
        </el-form-item>
        
        <el-form-item label="真实姓名" prop="real_name">
          <el-input v-model="editForm.real_name" />
        </el-form-item>
        
        <el-form-item label="学号" prop="student_id">
          <el-input v-model="editForm.student_id" />
        </el-form-item>
        
        <el-form-item label="学院" prop="college">
          <el-input v-model="editForm.college" />
        </el-form-item>
        
        <el-form-item label="QQ" prop="qq">
          <el-input v-model="editForm.qq" />
        </el-form-item>
        
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="editForm.email" />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="showEditDialog = false">取消</el-button>
        <el-button type="primary" @click="saveProfile" :loading="saving">
          保存
        </el-button>
      </template>
    </el-dialog>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Edit, Document, Star, Trophy, TrendCharts } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import NavBar from '@/components/NavBar.vue'
import api from '@/utils/api'

const userStore = useUserStore()

const showEditDialog = ref(false)
const saving = ref(false)
const editFormRef = ref()

const userStats = ref({
  totalSubmissions: 0,
  averageScore: 0,
  highestScore: 0,
  rankPosition: 0
})

const recentSubmissions = ref([])

const editForm = reactive({
  nickname: '',
  real_name: '',
  student_id: '',
  college: '',
  qq: '',
  email: ''
})

const editRules = {
  nickname: [
    { required: true, message: '请输入昵称', trigger: 'blur' }
  ],
  real_name: [
    { required: true, message: '请输入真实姓名', trigger: 'blur' }
  ],
  student_id: [
    { required: true, message: '请输入学号', trigger: 'blur' }
  ],
  college: [
    { required: true, message: '请输入学院', trigger: 'blur' }
  ],
  qq: [
    { required: true, message: '请输入QQ号', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ]
}

const loadUserStats = async () => {
  try {
    // 模拟统计数据，实际应该调用API
    userStats.value = {
      totalSubmissions: 12,
      averageScore: 85,
      highestScore: 98,
      rankPosition: 5
    }
  } catch (error) {
    console.error('加载用户统计失败:', error)
  }
}

const loadRecentSubmissions = async () => {
  try {
    const response = await api.get('/api/submissions/my', {
      params: { page: 1, page_size: 5 }
    })
    
    if (response.data.code === 0) {
      recentSubmissions.value = response.data.data || []
    }
  } catch (error) {
    console.error('加载最近提交失败:', error)
  }
}

const saveProfile = async () => {
  if (!editFormRef.value) return
  
  await editFormRef.value.validate(async (valid) => {
    if (valid) {
      saving.value = true
      
      try {
        const result = await userStore.updateProfile(editForm)
        
        if (result.success) {
          ElMessage.success(result.message)
          showEditDialog.value = false
        } else {
          ElMessage.error(result.message)
        }
      } finally {
        saving.value = false
      }
    }
  })
}

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

onMounted(() => {
  // 初始化编辑表单
  if (userStore.user) {
    Object.assign(editForm, {
      nickname: userStore.user.nickname,
      real_name: userStore.user.real_name,
      student_id: userStore.user.student_id,
      college: userStore.user.college,
      qq: userStore.user.qq,
      email: userStore.user.email
    })
  }
  
  loadUserStats()
  loadRecentSubmissions()
})
</script>

<style lang="scss" scoped>
.profile {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.page-content {
  flex: 1;
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  width: 100%;
}

.profile {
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
  
  .profile-content {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    
    .profile-card, .stats-card {
      grid-column: 1 / -1;
    }
    
    .recent-submissions {
      grid-column: 1 / -1;
    }
  }
  
  .card-header {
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
  
  .profile-info {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 16px;
    
    .info-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
      
      label {
        font-size: 14px;
        color: #666;
        font-weight: 500;
      }
      
      span {
        font-size: 16px;
        color: #333;
      }
    }
  }
  
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 20px;
  }
  
  .stat-item {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 20px;
    background: #f8f9fa;
    border-radius: 8px;
    
    .stat-icon {
      color: #667eea;
    }
    
    .stat-content {
      .stat-number {
        font-size: 24px;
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
  
  .submissions-list {
    .submission-item {
      padding: 16px;
      border: 1px solid #ebeef5;
      border-radius: 8px;
      margin-bottom: 12px;
      
      .submission-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 8px;
        
        h4 {
          font-size: 16px;
          font-weight: 600;
          color: #333;
          margin: 0;
        }
      }
      
      .submission-info {
        display: flex;
        justify-content: space-between;
        margin-bottom: 8px;
        
        .submission-point {
          color: #666;
          font-size: 14px;
        }
        
        .submission-time {
          color: #999;
          font-size: 12px;
        }
      }
      
      .submission-score {
        .score-label {
          color: #666;
          font-size: 14px;
        }
        
        .score-value {
          color: #67c23a;
          font-weight: 600;
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .profile {
    .profile-content {
      grid-template-columns: 1fr;
    }
    
    .profile-info {
      grid-template-columns: 1fr;
    }
    
    .stats-grid {
      grid-template-columns: repeat(2, 1fr);
    }
    
    .card-header {
      flex-direction: column;
      align-items: flex-start;
      gap: 12px;
    }
  }
}
</style>
