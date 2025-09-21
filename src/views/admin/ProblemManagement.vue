<template>
  <div class="problem-management">
    <div class="page-header">
      <h1>题目管理</h1>
      <el-button type="primary" @click="showCreateDialog = true">
        <el-icon><Plus /></el-icon>
        添加题目
      </el-button>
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
        
        <el-form-item>
          <el-button type="primary" @click="loadProblems">搜索</el-button>
          <el-button @click="resetFilters">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <!-- 题目列表 -->
    <div class="problems-grid">
      <div
        v-for="problem in problems"
        :key="problem.id"
        class="problem-card card card-hover"
      >
        <div class="problem-header">
          <div class="problem-title-section">
            <h3>{{ problem.title }}</h3>
            <el-tag type="info" size="small">{{ problem.direction?.name }}</el-tag>
          </div>
          <div class="problem-actions">
            <el-button size="small" @click="editProblem(problem)">编辑</el-button>
            <el-button size="small" type="danger" @click="deleteProblem(problem)">
              删除
            </el-button>
          </div>
        </div>
        
        <div class="problem-description">
          <p>{{ problem.description }}</p>
        </div>
        
        <div class="problem-stats">
          <div class="stat-item">
            <el-icon><Document /></el-icon>
            <span>{{ problem.submission_points?.length || 0 }} 个提交点</span>
          </div>
          <div class="stat-item">
            <el-icon><Star /></el-icon>
            <span>{{ problem.submissions?.length || 0 }} 次提交</span>
          </div>
        </div>
        
        <div class="problem-submission-points">
          <div class="points-header">
            <h4>提交点</h4>
            <el-button size="small" type="primary" @click="addSubmissionPoint(problem)">
              添加提交点
            </el-button>
          </div>
          
          <div v-if="problem.submission_points?.length > 0" class="points-list">
            <div
              v-for="point in problem.submission_points"
              :key="point.id"
              class="point-item"
            >
              <div class="point-info">
                <span class="point-name">{{ point.name }}</span>
                <span class="point-score">{{ point.max_score }} 分</span>
              </div>
              <div class="point-actions">
                <el-button size="small" @click="editSubmissionPoint(point)">编辑</el-button>
                <el-button size="small" type="danger" @click="deleteSubmissionPoint(point)">
                  删除
                </el-button>
              </div>
            </div>
          </div>
          
          <div v-else class="empty-points">
            <p>暂无提交点</p>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 创建/编辑题目对话框 -->
    <el-dialog
      v-model="showCreateDialog"
      :title="editingProblem ? '编辑题目' : '添加题目'"
      width="700px"
    >
      <el-form
        ref="problemFormRef"
        :model="problemForm"
        :rules="problemRules"
        label-width="100px"
      >
        <el-form-item label="题目标题" prop="title">
          <el-input v-model="problemForm.title" placeholder="请输入题目标题" />
        </el-form-item>
        
        <el-form-item label="技术方向" prop="direction_id">
          <el-select v-model="problemForm.direction_id" placeholder="请选择技术方向">
            <el-option
              v-for="direction in directions"
              :key="direction.id"
              :label="direction.name"
              :value="direction.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="题目描述" prop="description">
          <el-input
            v-model="problemForm.description"
            type="textarea"
            :rows="6"
            placeholder="请输入题目描述"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="cancelEdit">取消</el-button>
        <el-button type="primary" @click="saveProblem" :loading="saving">
          {{ editingProblem ? '更新' : '创建' }}
        </el-button>
      </template>
    </el-dialog>
    
    <!-- 创建/编辑提交点对话框 -->
    <el-dialog
      v-model="showPointDialog"
      :title="editingPoint ? '编辑提交点' : '添加提交点'"
      width="500px"
    >
      <el-form
        ref="pointFormRef"
        :model="pointForm"
        :rules="pointRules"
        label-width="100px"
      >
        <el-form-item label="提交点名称" prop="name">
          <el-input v-model="pointForm.name" placeholder="请输入提交点名称" />
        </el-form-item>
        
        <el-form-item label="满分" prop="max_score">
          <el-input-number
            v-model="pointForm.max_score"
            :min="1"
            :max="1000"
            placeholder="请输入满分"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="showPointDialog = false">取消</el-button>
        <el-button type="primary" @click="saveSubmissionPoint" :loading="saving">
          {{ editingPoint ? '更新' : '创建' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Document, Star } from '@element-plus/icons-vue'
import api from '@/utils/api'

const showCreateDialog = ref(false)
const showPointDialog = ref(false)
const saving = ref(false)
const editingProblem = ref(null)
const editingPoint = ref(null)
const problemFormRef = ref()
const pointFormRef = ref()

const directions = ref([])
const problems = ref([])

const filters = reactive({
  direction_id: null
})

const problemForm = reactive({
  title: '',
  direction_id: null,
  description: ''
})

const pointForm = reactive({
  name: '',
  max_score: 100
})

const problemRules = {
  title: [
    { required: true, message: '请输入题目标题', trigger: 'blur' }
  ],
  direction_id: [
    { required: true, message: '请选择技术方向', trigger: 'change' }
  ],
  description: [
    { required: true, message: '请输入题目描述', trigger: 'blur' }
  ]
}

const pointRules = {
  name: [
    { required: true, message: '请输入提交点名称', trigger: 'blur' }
  ],
  max_score: [
    { required: true, message: '请输入满分', trigger: 'blur' }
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
    } else {
      ElMessage.error(response.data.msg)
    }
  } catch (error) {
    ElMessage.error('加载题目列表失败')
  }
}

const resetFilters = () => {
  filters.direction_id = null
  loadProblems()
}

const editProblem = (problem) => {
  editingProblem.value = problem
  problemForm.title = problem.title
  problemForm.direction_id = problem.direction_id
  problemForm.description = problem.description
  showCreateDialog.value = true
}

const deleteProblem = async (problem) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除题目 "${problem.title}" 吗？此操作不可恢复。`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await api.delete(`/api/admin/problems/${problem.id}`)
    
    if (response.data.code === 0) {
      ElMessage.success('删除成功')
      loadProblems()
    } else {
      ElMessage.error(response.data.msg)
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const saveProblem = async () => {
  if (!problemFormRef.value) return
  
  await problemFormRef.value.validate(async (valid) => {
    if (valid) {
      saving.value = true
      
      try {
        let response
        
        if (editingProblem.value) {
          response = await api.put(`/api/admin/problems/${editingProblem.value.id}`, problemForm)
        } else {
          response = await api.post('/api/admin/problems', problemForm)
        }
        
        if (response.data.code === 0) {
          ElMessage.success(editingProblem.value ? '更新成功' : '创建成功')
          showCreateDialog.value = false
          cancelEdit()
          loadProblems()
        } else {
          ElMessage.error(response.data.msg)
        }
      } catch (error) {
        ElMessage.error(editingProblem.value ? '更新失败' : '创建失败')
      } finally {
        saving.value = false
      }
    }
  })
}

const addSubmissionPoint = (problem) => {
  editingPoint.value = null
  pointForm.name = ''
  pointForm.max_score = 100
  pointForm.problem_id = problem.id
  showPointDialog.value = true
}

const editSubmissionPoint = (point) => {
  editingPoint.value = point
  pointForm.name = point.name
  pointForm.max_score = point.max_score
  pointForm.problem_id = point.problem_id
  showPointDialog.value = true
}

const deleteSubmissionPoint = async (point) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除提交点 "${point.name}" 吗？此操作不可恢复。`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await api.delete(`/api/admin/submission-points/${point.id}`)
    
    if (response.data.code === 0) {
      ElMessage.success('删除成功')
      loadProblems()
    } else {
      ElMessage.error(response.data.msg)
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const saveSubmissionPoint = async () => {
  if (!pointFormRef.value) return
  
  await pointFormRef.value.validate(async (valid) => {
    if (valid) {
      saving.value = true
      
      try {
        let response
        
        if (editingPoint.value) {
          response = await api.put(`/api/admin/submission-points/${editingPoint.value.id}`, {
            name: pointForm.name,
            max_score: pointForm.max_score
          })
        } else {
          response = await api.post(`/api/admin/problems/${pointForm.problem_id}/submission-points`, {
            name: pointForm.name,
            max_score: pointForm.max_score
          })
        }
        
        if (response.data.code === 0) {
          ElMessage.success(editingPoint.value ? '更新成功' : '创建成功')
          showPointDialog.value = false
          loadProblems()
        } else {
          ElMessage.error(response.data.msg)
        }
      } catch (error) {
        ElMessage.error(editingPoint.value ? '更新失败' : '创建失败')
      } finally {
        saving.value = false
      }
    }
  })
}

const cancelEdit = () => {
  editingProblem.value = null
  showCreateDialog.value = false
  problemForm.title = ''
  problemForm.direction_id = null
  problemForm.description = ''
  problemFormRef.value?.resetFields()
}

onMounted(() => {
  loadDirections()
  loadProblems()
})
</script>

<style lang="scss" scoped>
.problem-management {
  .page-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 30px;
    
    h1 {
      font-size: 24px;
      font-weight: 600;
      color: #333;
      margin: 0;
    }
  }
  
  .filters {
    margin-bottom: 30px;
    padding: 20px;
  }
  
  .problems-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(500px, 1fr));
    gap: 20px;
  }
  
  .problem-card {
    padding: 24px;
    
    .problem-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
      
      .problem-title-section {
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
      
      .problem-actions {
        display: flex;
        gap: 8px;
      }
    }
    
    .problem-description {
      margin-bottom: 16px;
      
      p {
        color: #666;
        line-height: 1.6;
        margin: 0;
      }
    }
    
    .problem-stats {
      display: flex;
      gap: 20px;
      margin-bottom: 20px;
      
      .stat-item {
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
    
    .problem-submission-points {
      .points-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 12px;
        
        h4 {
          font-size: 16px;
          font-weight: 600;
          color: #333;
          margin: 0;
        }
      }
      
      .points-list {
        .point-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px;
          background: #f8f9fa;
          border-radius: 6px;
          margin-bottom: 8px;
          
          .point-info {
            display: flex;
            align-items: center;
            gap: 12px;
            
            .point-name {
              font-weight: 500;
              color: #333;
            }
            
            .point-score {
              color: #67c23a;
              font-weight: 600;
            }
          }
          
          .point-actions {
            display: flex;
            gap: 8px;
          }
        }
      }
      
      .empty-points {
        text-align: center;
        padding: 20px;
        color: #999;
        
        p {
          margin: 0;
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .problem-management {
    .page-header {
      flex-direction: column;
      align-items: flex-start;
      gap: 16px;
    }
    
    .problems-grid {
      grid-template-columns: 1fr;
    }
    
    .problem-card {
      .problem-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
      }
      
      .problem-stats {
        flex-direction: column;
        gap: 8px;
      }
      
      .points-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
      }
    }
  }
}
</style>
