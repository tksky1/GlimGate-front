<template>
  <div class="direction-management">
    <div class="page-header">
      <h1>方向管理</h1>
      <el-button type="primary" @click="showCreateDialog = true">
        <el-icon><Plus /></el-icon>
        添加方向
      </el-button>
    </div>
    
    <!-- 方向列表 -->
    <div class="directions-grid">
      <div
        v-for="direction in directions"
        :key="direction.id"
        class="direction-card card card-hover"
      >
        <div class="direction-header">
          <h3>{{ direction.name }}</h3>
          <div class="direction-actions">
            <el-button size="small" @click="editDirection(direction)">编辑</el-button>
            <el-button size="small" type="danger" @click="deleteDirection(direction)">
              删除
            </el-button>
          </div>
        </div>
        
        <div class="direction-description">
          <p>{{ direction.description || '暂无描述' }}</p>
        </div>
        
        <div class="direction-stats">
          <div class="stat-item">
            <el-icon><Document /></el-icon>
            <span>{{ direction.problems?.length || 0 }} 个题目</span>
          </div>
          <div class="stat-item">
            <el-icon><User /></el-icon>
            <span>{{ direction.managers?.length || 0 }} 个负责人</span>
          </div>
        </div>
        
        <div v-if="direction.managers?.length > 0" class="direction-managers">
          <h4>负责人：</h4>
          <div class="managers-list">
            <el-tag
              v-for="manager in direction.managers"
              :key="manager.id"
              size="small"
              type="info"
            >
              {{ manager.nickname }}
            </el-tag>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 创建/编辑方向对话框 -->
    <el-dialog
      v-model="showCreateDialog"
      :title="editingDirection ? '编辑方向' : '添加方向'"
      width="600px"
    >
      <el-form
        ref="directionFormRef"
        :model="directionForm"
        :rules="directionRules"
        label-width="100px"
      >
        <el-form-item label="方向名称" prop="name">
          <el-input v-model="directionForm.name" placeholder="请输入方向名称" />
        </el-form-item>
        
        <el-form-item label="方向描述" prop="description">
          <el-input
            v-model="directionForm.description"
            type="textarea"
            :rows="4"
            placeholder="请输入方向描述"
          />
        </el-form-item>
        
        <el-form-item label="负责人" prop="managers">
          <el-select
            v-model="directionForm.managers"
            multiple
            placeholder="请选择负责人"
            style="width: 100%"
          >
            <el-option
              v-for="user in allUsers"
              :key="user.id"
              :label="user.nickname"
              :value="user.id"
            />
          </el-select>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="cancelEdit">取消</el-button>
        <el-button type="primary" @click="saveDirection" :loading="saving">
          {{ editingDirection ? '更新' : '创建' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Document, User } from '@element-plus/icons-vue'
import api from '@/utils/api'

const showCreateDialog = ref(false)
const saving = ref(false)
const editingDirection = ref(null)
const directionFormRef = ref()

const directions = ref([])
const allUsers = ref([])

const directionForm = reactive({
  name: '',
  description: '',
  managers: []
})

const directionRules = {
  name: [
    { required: true, message: '请输入方向名称', trigger: 'blur' }
  ]
}

const loadDirections = async () => {
  try {
    const response = await api.get('/api/directions')
    if (response.data.code === 0) {
      directions.value = response.data.data || []
    } else {
      ElMessage.error(response.data.msg)
    }
  } catch (error) {
    ElMessage.error('加载方向列表失败')
  }
}

const loadUsers = async () => {
  try {
    const response = await api.get('/api/admin/users')
    if (response.data.code === 0) {
      allUsers.value = response.data.data?.users || []
    } else {
      console.error('加载用户列表失败:', response.data.msg)
    }
  } catch (error) {
    console.error('加载用户列表失败:', error)
  }
}

const editDirection = (direction) => {
  editingDirection.value = direction
  directionForm.name = direction.name
  directionForm.description = direction.description || ''
  directionForm.managers = direction.managers?.map(m => m.id) || []
  showCreateDialog.value = true
}

const deleteDirection = async (direction) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除方向 "${direction.name}" 吗？此操作不可恢复。`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await api.delete(`/api/admin/directions/${direction.id}`)
    
    if (response.data.code === 0) {
      ElMessage.success('删除成功')
      loadDirections()
    } else {
      ElMessage.error(response.data.msg)
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const saveDirection = async () => {
  if (!directionFormRef.value) return
  
  await directionFormRef.value.validate(async (valid) => {
    if (valid) {
      saving.value = true
      
      try {
        let response
        const formData = {
          name: directionForm.name,
          description: directionForm.description,
          manager_ids: directionForm.managers // 确保正确传递manager_ids字段
        }
        
        if (editingDirection.value) {
          response = await api.put(`/api/admin/directions/${editingDirection.value.id}`, formData)
        } else {
          response = await api.post('/api/admin/directions', formData)
        }
        
        if (response.data.code === 0) {
          ElMessage.success(editingDirection.value ? '更新成功' : '创建成功')
          showCreateDialog.value = false
          cancelEdit()
          loadDirections()
        } else {
          ElMessage.error(response.data.msg)
        }
      } catch (error) {
        ElMessage.error(editingDirection.value ? '更新失败' : '创建失败')
      } finally {
        saving.value = false
      }
    }
  })
}

const cancelEdit = () => {
  editingDirection.value = null
  showCreateDialog.value = false
  directionForm.name = ''
  directionForm.description = ''
  directionForm.managers = []
  directionFormRef.value?.resetFields()
}

onMounted(() => {
  loadDirections()
  loadUsers()
})
</script>

<style lang="scss" scoped>
.direction-management {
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
  
  .directions-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
    gap: 20px;
  }
  
  .direction-card {
    padding: 24px;
    
    .direction-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
      
      h3 {
        font-size: 18px;
        font-weight: 600;
        color: #333;
        margin: 0;
      }
      
      .direction-actions {
        display: flex;
        gap: 8px;
      }
    }
    
    .direction-description {
      margin-bottom: 16px;
      
      p {
        color: #666;
        line-height: 1.6;
        margin: 0;
      }
    }
    
    .direction-stats {
      display: flex;
      gap: 20px;
      margin-bottom: 16px;
      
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
    
    .direction-managers {
      h4 {
        font-size: 14px;
        font-weight: 600;
        color: #333;
        margin: 0 0 8px 0;
      }
      
      .managers-list {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
    }
  }
}

@media (max-width: 768px) {
  .direction-management {
    .page-header {
      flex-direction: column;
      align-items: flex-start;
      gap: 16px;
    }
    
    .directions-grid {
      grid-template-columns: 1fr;
    }
  }
}
</style>
