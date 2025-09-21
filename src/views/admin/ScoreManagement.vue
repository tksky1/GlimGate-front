<template>
  <div class="score-management">
    <div class="page-header">
      <h1>评分管理</h1>
      <p>对用户提交的作业进行评分</p>
    </div>
    
    <!-- 筛选器 -->
    <div class="filters card">
      <el-form :model="filters" inline>
        <el-form-item label="技术方向">
          <el-select v-model="filters.direction_id" placeholder="全部方向" clearable @change="loadProblems" style="width: 200px">
            <el-option
              v-for="direction in directions"
              :key="direction.id"
              :label="direction.name"
              :value="direction.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="题目">
          <el-select v-model="filters.problem_id" placeholder="全部题目" clearable style="width: 250px">
            <el-option
              v-for="problem in problems"
              :key="problem.id"
              :label="problem.title"
              :value="problem.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="状态">
          <el-select v-model="filters.status" placeholder="全部状态" clearable>
            <el-option label="待评分" value="pending" />
            <el-option label="已评分" value="scored" />
          </el-select>
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="loadSubmissions">搜索</el-button>
          <el-button @click="resetFilters">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <!-- 待评分提交列表 -->
    <div class="pending-submissions card">
      <div class="section-header">
        <h2>待评分提交</h2>
        <el-badge :value="pendingSubmissions.length" type="danger" />
      </div>
      
      <div v-if="loading" class="loading-container">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>加载中...</span>
      </div>
      
      <div v-else-if="pendingSubmissions.length === 0" class="empty-state">
        <el-icon class="empty-icon"><Star /></el-icon>
        <p class="empty-text">暂无待评分提交</p>
      </div>
      
      <div v-else class="submissions-list">
        <div
          v-for="submission in pendingSubmissions"
          :key="submission.id"
          class="submission-item"
        >
          <div class="submission-header">
            <div class="submission-info">
              <h3>{{ submission.problem?.title }}</h3>
              <p class="submission-point">{{ submission.submission_point?.name }}</p>
              <p class="submission-user">提交者：{{ submission.user?.nickname }}</p>
            </div>
            <div class="submission-meta">
              <span class="submission-time">{{ formatDate(submission.created_at) }}</span>
              <span class="max-score">满分：{{ submission.submission_point?.max_score }} 分</span>
            </div>
          </div>
          
          <div class="submission-content">
            <h4>提交内容：</h4>
            <div class="content-text">{{ submission.content }}</div>
          </div>
          
          <div class="submission-actions">
            <el-button type="primary" @click="openScoreDialog(submission)">
              立即评分
            </el-button>
            <el-button @click="viewSubmission(submission)">
              查看详情
            </el-button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 我的评分记录 -->
    <div class="my-scores card">
      <div class="section-header">
        <h2>我的评分记录</h2>
      </div>
      
      <div v-if="myScores.length === 0" class="empty-state">
        <el-icon class="empty-icon"><Document /></el-icon>
        <p class="empty-text">暂无评分记录</p>
      </div>
      
      <div v-else class="scores-list">
        <div
          v-for="score in myScores"
          :key="score.id"
          class="score-item"
        >
          <div class="score-header">
            <div class="score-info">
              <h4>{{ score.submission?.problem?.title }}</h4>
              <p>{{ score.submission?.submission_point?.name }} - {{ score.user?.nickname }}</p>
            </div>
            <div class="score-value">
              <span class="score-number">{{ score.score }}</span>
              <span class="score-max">/ {{ score.submission?.submission_point?.max_score }}</span>
            </div>
          </div>
          
          <div v-if="score.comment" class="score-comment">
            <p>{{ score.comment }}</p>
          </div>
          
          <div class="score-meta">
            <span>{{ formatDate(score.created_at) }}</span>
            <div class="score-actions">
              <el-button size="small" @click="editScore(score)">编辑</el-button>
              <el-button size="small" type="danger" @click="deleteScore(score)">删除</el-button>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 评分对话框 -->
    <el-dialog
      v-model="showScoreDialog"
      :title="`评分 - ${selectedSubmission?.problem?.title}`"
      width="700px"
    >
      <div v-if="selectedSubmission" class="score-dialog-content">
        <div class="submission-info">
          <h4>{{ selectedSubmission.submission_point?.name }}</h4>
          <p><strong>提交者：</strong>{{ selectedSubmission.user?.nickname }}</p>
          <p><strong>提交时间：</strong>{{ formatDate(selectedSubmission.created_at) }}</p>
          <p><strong>满分：</strong>{{ selectedSubmission.submission_point?.max_score }} 分</p>
        </div>
        
        <div class="submission-content">
          <h4>提交内容：</h4>
          <div class="content-text">{{ selectedSubmission.content }}</div>
        </div>
        
        <el-form
          ref="scoreFormRef"
          :model="scoreForm"
          :rules="scoreRules"
          label-width="100px"
        >
          <el-form-item label="评分" prop="score">
            <el-input-number
              v-model="scoreForm.score"
              :min="0"
              :max="selectedSubmission.submission_point?.max_score"
              placeholder="请输入分数"
            />
            <span class="score-hint">满分 {{ selectedSubmission.submission_point?.max_score }} 分</span>
          </el-form-item>
          
          <el-form-item label="评语" prop="comment">
            <el-input
              v-model="scoreForm.comment"
              type="textarea"
              :rows="4"
              placeholder="请输入评语（可选）"
            />
          </el-form-item>
        </el-form>
      </div>
      
      <template #footer>
        <el-button @click="showScoreDialog = false">取消</el-button>
        <el-button type="primary" @click="submitScore" :loading="scoring">
          {{ editingScore ? '更新评分' : '提交评分' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Loading, Star, Document } from '@element-plus/icons-vue'
import api from '@/utils/api'

const loading = ref(false)
const scoring = ref(false)
const showScoreDialog = ref(false)
const editingScore = ref(false)
const scoreFormRef = ref()

const directions = ref([])
const problems = ref([])
const pendingSubmissions = ref([])
const myScores = ref([])
const selectedSubmission = ref(null)

const filters = reactive({
  direction_id: null,
  problem_id: null,
  status: 'pending'
})

const scoreForm = reactive({
  id: null,
  score: 0,
  comment: ''
})

const scoreRules = {
  score: [
    { required: true, message: '请输入分数', trigger: 'blur' }
  ]
}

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
  try {
    const params = filters.direction_id ? { direction_id: filters.direction_id } : {}
    const response = await api.get('/api/problems', { params })
    
    if (response.data.code === 0) {
      problems.value = response.data.data || []
    }
  } catch (error) {
    ElMessage.error('加载题目列表失败')
  }
}

const loadSubmissions = async () => {
  loading.value = true
  
  try {
    const params = {
      problem_id: filters.problem_id
    }
    
    const response = await api.get('/api/admin/submissions/review', { params })
    
    if (response.data.code === 0) {
      pendingSubmissions.value = response.data.data || []
    } else {
      ElMessage.error(response.data.msg)
    }
  } catch (error) {
    ElMessage.error('加载待评分提交失败')
  } finally {
    loading.value = false
  }
}

const loadMyScores = async () => {
  try {
    const params = {
      problem_id: filters.problem_id
    }
    
    const response = await api.get('/api/admin/scores/my', { params })
    
    if (response.data.code === 0) {
      myScores.value = response.data.data || []
    }
  } catch (error) {
    ElMessage.error('加载评分记录失败')
  }
}

const resetFilters = () => {
  filters.direction_id = null
  filters.problem_id = null
  filters.status = 'pending'
  loadSubmissions()
  loadMyScores()
}

const openScoreDialog = (submission) => {
  selectedSubmission.value = submission
  editingScore.value = false
  scoreForm.score = 0
  scoreForm.comment = ''
  showScoreDialog.value = true
}

const editScore = (score) => {
  selectedSubmission.value = score.submission
  editingScore.value = true
  scoreForm.score = score.score
  scoreForm.comment = score.comment || ''
  // 保存当前编辑的评分ID
  scoreForm.id = score.id
  showScoreDialog.value = true
}

const submitScore = async () => {
  if (!scoreFormRef.value) return
  
  await scoreFormRef.value.validate(async (valid) => {
    if (valid) {
      scoring.value = true
      
      try {
        let response
        
        if (editingScore.value) {
          // 更新评分
          response = await api.put(`/api/admin/scores/${scoreForm.id}`, {
            score: scoreForm.score,
            comment: scoreForm.comment
          })
        } else {
          // 创建评分
          response = await api.post('/api/admin/scores', {
            submission_id: selectedSubmission.value.id,
            score: scoreForm.score,
            comment: scoreForm.comment
          })
        }
        
        if (response.data.code === 0) {
          ElMessage.success(editingScore.value ? '评分更新成功' : '评分提交成功')
          showScoreDialog.value = false
          
          // 从待评分列表中移除已评分的提交
          if (!editingScore.value) {
            pendingSubmissions.value = pendingSubmissions.value.filter(
              submission => submission.id !== selectedSubmission.value.id
            )
          }
          
          loadMyScores()
        } else {
          ElMessage.error(response.data.msg)
        }
      } catch (error) {
        ElMessage.error(editingScore.value ? '评分更新失败' : '评分提交失败')
      } finally {
        scoring.value = false
      }
    }
  })
}

const deleteScore = async (score) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这个评分吗？此操作不可恢复。',
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await api.delete(`/api/admin/scores/${score.id}`)
    
    if (response.data.code === 0) {
      ElMessage.success('删除成功')
      // 将对应的提交重新添加到待评分列表中
      if (score.submission) {
        // 检查提交是否已经在待评分列表中
        const exists = pendingSubmissions.value.some(s => s.id === score.submission.id)
        if (!exists) {
          pendingSubmissions.value.push(score.submission)
        }
      }
      loadMyScores()
    } else {
      ElMessage.error(response.data.msg)
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const viewSubmission = (submission) => {
  // 可以打开一个对话框显示提交详情
  ElMessage.info('查看提交详情功能待实现')
}

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

onMounted(() => {
  loadDirections()
  loadProblems()
  loadSubmissions()
  loadMyScores()
})
</script>

<style lang="scss" scoped>
.score-management {
  .page-header {
    margin-bottom: 30px;
    
    h1 {
      font-size: 24px;
      font-weight: 600;
      color: #333;
      margin-bottom: 8px;
    }
    
    p {
      color: #666;
      margin: 0;
    }
  }
  
  .filters {
    margin-bottom: 30px;
    padding: 20px;
  }
  
  .pending-submissions, .my-scores {
    margin-bottom: 30px;
    padding: 24px;
    
    .section-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 20px;
      
      h2 {
        font-size: 20px;
        font-weight: 600;
        color: #333;
        margin: 0;
      }
    }
  }
  
  .submissions-list {
    .submission-item {
      padding: 20px;
      border: 1px solid #ebeef5;
      border-radius: 8px;
      margin-bottom: 16px;
      
      .submission-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 16px;
        
        .submission-info {
          h3 {
            font-size: 16px;
            font-weight: 600;
            color: #333;
            margin: 0 0 8px 0;
          }
          
          p {
            color: #666;
            margin: 4px 0;
            font-size: 14px;
          }
        }
        
        .submission-meta {
          text-align: right;
          
          span {
            display: block;
            color: #666;
            font-size: 14px;
            margin-bottom: 4px;
          }
        }
      }
      
      .submission-content {
        margin-bottom: 16px;
        
        h4 {
          font-size: 14px;
          font-weight: 600;
          color: #333;
          margin: 0 0 8px 0;
        }
        
        .content-text {
          background: #f8f9fa;
          padding: 12px;
          border-radius: 6px;
          color: #666;
          line-height: 1.6;
          word-break: break-all;
        }
      }
      
      .submission-actions {
        display: flex;
        gap: 8px;
        justify-content: flex-end;
      }
    }
  }
  
  .scores-list {
    .score-item {
      padding: 20px;
      border: 1px solid #ebeef5;
      border-radius: 8px;
      margin-bottom: 16px;
      
      .score-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
        
        .score-info {
          h4 {
            font-size: 16px;
            font-weight: 600;
            color: #333;
            margin: 0 0 4px 0;
          }
          
          p {
            color: #666;
            margin: 0;
            font-size: 14px;
          }
        }
        
        .score-value {
          .score-number {
            font-size: 24px;
            font-weight: 700;
            color: #67c23a;
          }
          
          .score-max {
            color: #666;
            font-size: 16px;
          }
        }
      }
      
      .score-comment {
        margin-bottom: 12px;
        
        p {
          color: #666;
          font-style: italic;
          margin: 0;
          line-height: 1.6;
        }
      }
      
      .score-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
        
        span {
          color: #999;
          font-size: 12px;
        }
        
        .score-actions {
          display: flex;
          gap: 8px;
        }
      }
    }
  }
  
  .score-dialog-content {
    .submission-info {
      margin-bottom: 20px;
      padding: 16px;
      background: #f8f9fa;
      border-radius: 8px;
      
      h4 {
        font-size: 16px;
        font-weight: 600;
        color: #333;
        margin: 0 0 8px 0;
      }
      
      p {
        color: #666;
        margin: 4px 0;
        font-size: 14px;
      }
    }
    
    .submission-content {
      margin-bottom: 20px;
      
      h4 {
        font-size: 14px;
        font-weight: 600;
        color: #333;
        margin: 0 0 8px 0;
      }
      
      .content-text {
        background: #f8f9fa;
        padding: 12px;
        border-radius: 6px;
        color: #666;
        line-height: 1.6;
        word-break: break-all;
      }
    }
    
    .score-hint {
      margin-left: 8px;
      color: #666;
      font-size: 14px;
    }
  }
}

@media (max-width: 768px) {
  .score-management {
    .submission-item {
      .submission-header {
        flex-direction: column;
        gap: 12px;
        
        .submission-meta {
          text-align: left;
        }
      }
      
      .submission-actions {
        flex-direction: column;
      }
    }
    
    .score-item {
      .score-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
      }
      
      .score-meta {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
      }
    }
  }
}
</style>
