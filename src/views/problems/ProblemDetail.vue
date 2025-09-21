<template>
  <div class="problem-detail">
    <NavBar />
    <div class="page-content">
      <div v-if="loading" class="loading-container">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>加载中...</span>
      </div>
      
      <div v-else-if="problem" class="problem-content">
      <!-- 题目信息 -->
      <div class="problem-header card">
        <div class="header-content">
          <div class="problem-title-section">
            <h1 class="problem-title">{{ problem.title }}</h1>
            <el-tag type="primary" size="large">{{ problem.direction?.name }}</el-tag>
          </div>
          
          <div class="problem-description">
            <h3>题目描述</h3>
            <div class="description-content">
              {{ problem.description }}
            </div>
          </div>
        </div>
      </div>
      
      <!-- 提交点列表 -->
      <div class="submission-points card">
        <div class="section-header">
          <h2>提交点</h2>
          <p>选择提交点进行提交</p>
        </div>
        
        <div class="points-grid">
          <div
            v-for="point in submissionPoints"
            :key="point.id"
            class="point-card card card-hover"
            @click="selectSubmissionPoint(point)"
          >
            <div class="point-header">
              <h3 class="point-name">{{ point.name }}</h3>
              <el-tag type="success" size="small">{{ point.max_score }} 分</el-tag>
            </div>
            
            <div class="point-meta">
              <div class="meta-item">
                <el-icon><Document /></el-icon>
                <span>{{ point.submissions?.length || 0 }} 次提交</span>
              </div>
            </div>
            
            <div class="point-actions">
              <el-button type="primary" size="small" @click="openSubmissionDialog(point)">
                提交
              </el-button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 我的提交记录 -->
      <div class="my-submissions card">
        <div class="section-header">
          <h2>我的提交记录</h2>
          <p>查看你的提交历史和评分</p>
        </div>
        
        <div v-if="mySubmissions.length === 0" class="empty-state">
          <el-icon class="empty-icon"><Document /></el-icon>
          <p class="empty-text">暂无提交记录</p>
        </div>
        
        <div v-else class="submissions-list">
          <div
            v-for="submission in mySubmissions"
            :key="submission.id"
            class="submission-item"
          >
            <div class="submission-header">
              <div class="submission-info">
                <h4>{{ submission.submission_point?.name }}</h4>
                <span class="submission-time">{{ formatDate(submission.created_at) }}</span>
              </div>
              <div class="submission-status">
                <el-tag v-if="submission.scores?.length > 0" type="success">
                  已评分
                </el-tag>
                <el-tag v-else type="warning">
                  待评分
                </el-tag>
              </div>
            </div>
            
            <div class="submission-content">
              <p>{{ submission.content }}</p>
            </div>
            
            <div v-if="submission.scores?.length > 0" class="submission-scores">
              <div class="score-item" v-for="score in submission.scores" :key="score.id">
                <span class="score-label">评分：</span>
                <span class="score-value">{{ score.score }} / {{ submission.submission_point?.max_score }}</span>
                <span v-if="score.comment" class="score-comment">{{ score.comment }}</span>
              </div>
            </div>
            
            <div class="submission-actions">
              <el-button size="small" type="primary" @click="editSubmission(submission)">
                重新提交
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 提交对话框 -->
    <el-dialog
      v-model="showSubmissionDialog"
      :title="`提交到 ${selectedPoint?.name}`"
      width="600px"
    >
      <el-form
        ref="submissionFormRef"
        :model="submissionForm"
        :rules="submissionRules"
        label-width="100px"
      >
        <el-form-item label="提交内容" prop="content">
          <el-input
            v-model="submissionForm.content"
            type="textarea"
            :rows="6"
            placeholder="请输入提交内容，可以是文本描述或Git仓库地址"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="showSubmissionDialog = false">取消</el-button>
        <el-button type="primary" @click="submitContent" :loading="submitting">
          提交
        </el-button>
      </template>
    </el-dialog>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Loading, Document } from '@element-plus/icons-vue'
import NavBar from '@/components/NavBar.vue'
import api from '@/utils/api'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const submitting = ref(false)
const showSubmissionDialog = ref(false)
const submissionFormRef = ref()

const problem = ref(null)
const submissionPoints = ref([])
const mySubmissions = ref([])
const selectedPoint = ref(null)

const submissionForm = reactive({
  content: ''
})

const submissionRules = {
  content: [
    { required: true, message: '请输入提交内容', trigger: 'blur' }
  ]
}

const loadProblem = async () => {
  loading.value = true
  
  try {
    const problemId = route.params.id
    const response = await api.get(`/api/problems/${problemId}`)
    
    if (response.data.code === 0) {
      problem.value = response.data.data
    } else {
      ElMessage.error(response.data.msg)
      router.push('/problems')
    }
  } catch (error) {
    ElMessage.error('加载题目详情失败')
    router.push('/problems')
  } finally {
    loading.value = false
  }
}

const loadSubmissionPoints = async () => {
  try {
    const problemId = route.params.id
    const response = await api.get(`/api/problems/${problemId}/submission-points`)
    
    if (response.data.code === 0) {
      submissionPoints.value = response.data.data || []
    }
  } catch (error) {
    ElMessage.error('加载提交点失败')
  }
}

const loadMySubmissions = async () => {
  try {
    const problemId = route.params.id
    const response = await api.get('/api/submissions/my', {
      params: { problem_id: problemId }
    })
    
    if (response.data.code === 0) {
      mySubmissions.value = response.data.data || []
    }
  } catch (error) {
    ElMessage.error('加载提交记录失败')
  }
}

const selectSubmissionPoint = (point) => {
  selectedPoint.value = point
  submissionForm.content = ''
  showSubmissionDialog.value = true
}

const submitContent = async () => {
  if (!submissionFormRef.value) return
  
  await submissionFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      
      try {
        const response = await api.post('/api/submissions', {
          problem_id: parseInt(route.params.id),
          submission_point_id: selectedPoint.value.id,
          content: submissionForm.content
        })
        
        if (response.data.code === 0) {
          ElMessage.success('提交成功')
          showSubmissionDialog.value = false
          loadMySubmissions()
        } else {
          ElMessage.error(response.data.msg)
        }
      } catch (error) {
        ElMessage.error('提交失败')
      } finally {
        submitting.value = false
      }
    }
  })
}

const viewSubmission = (submission) => {
  // 可以打开一个对话框显示提交详情
  ElMessage.info('查看提交详情功能待实现')
}

const deleteSubmission = async (submission) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这个提交吗？此操作不可恢复。',
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await api.delete(`/api/submissions/${submission.id}`)
    
    if (response.data.code === 0) {
      ElMessage.success('删除成功')
      loadMySubmissions()
    } else {
      ElMessage.error(response.data.msg)
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

onMounted(() => {
  loadProblem()
  loadSubmissionPoints()
  loadMySubmissions()
})
</script>

<style lang="scss" scoped>
.problem-detail {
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

.problem-detail {
  .problem-content {
    .problem-header {
      margin-bottom: 30px;
      padding: 30px;
      
      .problem-title-section {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 20px;
        
        .problem-title {
          font-size: 28px;
          font-weight: 600;
          color: #333;
          margin: 0;
        }
      }
      
      .problem-description {
        h3 {
          font-size: 18px;
          font-weight: 600;
          color: #333;
          margin-bottom: 12px;
        }
        
        .description-content {
          color: #666;
          line-height: 1.8;
          font-size: 16px;
        }
      }
    }
    
    .submission-points {
      margin-bottom: 30px;
      padding: 30px;
      
      .section-header {
        margin-bottom: 24px;
        
        h2 {
          font-size: 20px;
          font-weight: 600;
          color: #333;
          margin-bottom: 8px;
        }
        
        p {
          color: #666;
          margin: 0;
        }
      }
      
      .points-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 20px;
      }
      
      .point-card {
        padding: 20px;
        cursor: pointer;
        
        .point-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
          
          .point-name {
            font-size: 16px;
            font-weight: 600;
            color: #333;
            margin: 0;
          }
        }
        
        .point-meta {
          margin-bottom: 16px;
          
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
        
        .point-actions {
          display: flex;
          justify-content: flex-end;
        }
      }
    }
    
    .my-submissions {
      padding: 30px;
      
      .section-header {
        margin-bottom: 24px;
        
        h2 {
          font-size: 20px;
          font-weight: 600;
          color: #333;
          margin-bottom: 8px;
        }
        
        p {
          color: #666;
          margin: 0;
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
            align-items: center;
            justify-content: space-between;
            margin-bottom: 12px;
            
            .submission-info {
              h4 {
                font-size: 16px;
                font-weight: 600;
                color: #333;
                margin: 0 0 4px 0;
              }
              
              .submission-time {
                color: #666;
                font-size: 14px;
              }
            }
          }
          
          .submission-content {
            margin-bottom: 16px;
            
            p {
              color: #666;
              line-height: 1.6;
              word-break: break-all;
            }
          }
          
          .submission-scores {
            margin-bottom: 16px;
            
            .score-item {
              display: flex;
              align-items: center;
              gap: 8px;
              margin-bottom: 8px;
              
              .score-label {
                color: #666;
                font-size: 14px;
              }
              
              .score-value {
                color: #67c23a;
                font-weight: 600;
              }
              
              .score-comment {
                color: #666;
                font-size: 14px;
                font-style: italic;
              }
            }
          }
          
          .submission-actions {
            display: flex;
            gap: 8px;
          }
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .problem-detail {
    .problem-content {
      .submission-points {
        .points-grid {
          grid-template-columns: 1fr;
        }
      }
      
      .submission-item {
        .submission-header {
          flex-direction: column;
          align-items: flex-start;
          gap: 8px;
        }
        
        .submission-actions {
          flex-direction: column;
        }
      }
    }
  }
}
</style>
