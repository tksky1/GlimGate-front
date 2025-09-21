<template>
  <div class="submission-list">
    <NavBar />
    <div class="page-content">
      <div class="page-header">
        <h1>我的提交</h1>
        <p>查看你的所有提交记录和评分情况</p>
      </div>
    
    <!-- 筛选器 -->
    <div class="filters card">
      <el-form :model="filters" inline>
        <el-form-item label="技术方向">
          <el-select v-model="filters.direction_id" placeholder="全部方向" clearable style="width: 200px">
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
            <el-option label="已评分" value="scored" />
            <el-option label="待评分" value="pending" />
          </el-select>
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="loadSubmissions">搜索</el-button>
          <el-button @click="resetFilters">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <!-- 提交列表 -->
    <div class="submissions-container">
      <div v-if="loading" class="loading-container">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>加载中...</span>
      </div>
      
      <div v-else-if="submissions.length === 0" class="empty-state">
        <el-icon class="empty-icon"><Document /></el-icon>
        <p class="empty-text">暂无提交记录</p>
        <el-button type="primary" @click="$router.push('/problems')">
          去提交题目
        </el-button>
      </div>
      
      <div v-else class="submissions-grid">
        <div
          v-for="submission in submissions"
          :key="submission.id"
          class="submission-card card card-hover"
        >
          <div class="submission-header">
            <div class="submission-title">
              <h3>{{ submission.problem?.title || '未知题目' }}</h3>
              <el-tag type="info" size="small">{{ submission.problem?.direction?.name || '未知方向' }}</el-tag>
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
          
          <div class="submission-point">
            <h4>{{ submission.submission_point?.name || '未知提交点' }}</h4>
            <span class="max-score">满分：{{ submission.submission_point?.max_score || 0 }} 分</span>
          </div>
          
          <div class="submission-content">
            <p>{{ submission.content }}</p>
          </div>
          
          <div class="submission-scores" v-if="submission.scores?.length > 0">
            <div class="score-item" v-for="score in submission.scores" :key="score.id">
              <div class="score-info">
                <span class="score-value">{{ score.score }} / {{ submission.submission_point?.max_score }}</span>
                <span class="score-percentage">
                  {{ Math.round((score.score / submission.submission_point?.max_score) * 100) }}%
                </span>
              </div>
              <div v-if="score.comment" class="score-comment">
                <p>{{ score.comment }}</p>
              </div>
              <div class="score-meta">
                <span>评分人：{{ score.reviewer?.nickname }}</span>
                <span>{{ formatDate(score.created_at) }}</span>
              </div>
            </div>
          </div>
          
          <div class="submission-meta">
            <span class="submission-time">{{ formatDate(submission.created_at) }}</span>
            <div class="submission-actions">
              <el-button size="small" type="danger" @click="deleteSubmission(submission)">
                删除
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 分页 -->
    <div v-if="submissions.length > 0" class="pagination">
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadSubmissions"
        @current-change="loadSubmissions"
      />
    </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Loading, Document } from '@element-plus/icons-vue'
import NavBar from '@/components/NavBar.vue'
import api from '@/utils/api'

const loading = ref(false)
const directions = ref([])
const problems = ref([])
const submissions = ref([])

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const filters = reactive({
  direction_id: null,
  problem_id: null,
  status: null
})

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
      page: pagination.page,
      page_size: pagination.pageSize,
      ...filters
    }
    
    const response = await api.get('/api/submissions/my', { params })
    
    if (response.data.code === 0) {
      submissions.value = response.data.data || []
      pagination.total = response.data.total || 0
    } else {
      ElMessage.error(response.data.msg)
    }
  } catch (error) {
    ElMessage.error('加载提交记录失败')
  } finally {
    loading.value = false
  }
}

const resetFilters = () => {
  filters.direction_id = null
  filters.problem_id = null
  filters.status = null
  pagination.page = 1
  loadSubmissions()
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
      loadSubmissions()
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
  loadDirections()
  loadProblems()
  loadSubmissions()
})
</script>

<style lang="scss" scoped>
.submission-list {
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

.submission-list {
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
  
  .filters {
    margin-bottom: 30px;
    padding: 20px;
  }
  
  .submissions-container {
    margin-bottom: 30px;
  }
  
  .submissions-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
    gap: 20px;
  }
  
  .submission-card {
    padding: 24px;
    
    .submission-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
      
      .submission-title {
        display: flex;
        align-items: center;
        gap: 12px;
        
        h3 {
          font-size: 18px;
          font-weight: 600;
          color: #333;
          margin: 0;
        }
      }
    }
    
    .submission-point {
      margin-bottom: 16px;
      
      h4 {
        font-size: 16px;
        font-weight: 600;
        color: #333;
        margin: 0 0 4px 0;
      }
      
      .max-score {
        color: #666;
        font-size: 14px;
      }
    }
    
    .submission-content {
      margin-bottom: 16px;
      
      p {
        color: #666;
        line-height: 1.6;
        word-break: break-all;
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
    }
    
    .submission-scores {
      margin-bottom: 16px;
      padding: 16px;
      background: #f8f9fa;
      border-radius: 8px;
      
      .score-item {
        .score-info {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 8px;
          
          .score-value {
            font-size: 18px;
            font-weight: 600;
            color: #67c23a;
          }
          
          .score-percentage {
            color: #666;
            font-size: 14px;
          }
        }
        
        .score-comment {
          margin-bottom: 8px;
          
          p {
            color: #666;
            font-style: italic;
            margin: 0;
          }
        }
        
        .score-meta {
          display: flex;
          justify-content: space-between;
          color: #999;
          font-size: 12px;
        }
      }
    }
    
    .submission-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      
      .submission-time {
        color: #666;
        font-size: 14px;
      }
      
      .submission-actions {
        display: flex;
        gap: 8px;
      }
    }
  }
  
  .pagination {
    display: flex;
    justify-content: center;
  }
}

@media (max-width: 768px) {
  .submission-list {
    .submissions-grid {
      grid-template-columns: 1fr;
    }
    
    .submission-card {
      .submission-meta {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
        
        .submission-actions {
          width: 100%;
          justify-content: flex-end;
        }
      }
    }
  }
}
</style>
