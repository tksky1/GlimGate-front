<template>
  <div class="user-management">
    <div class="page-header">
      <h1>用户管理</h1>
      <el-button type="primary" @click="showCreateDialog = true">
        <el-icon><Plus /></el-icon>
        添加用户
      </el-button>
    </div>
    
    <!-- 搜索和筛选 -->
    <div class="filters card">
      <el-form :model="filters" inline>
        <el-form-item label="搜索">
          <el-input
            v-model="filters.keyword"
            placeholder="搜索用户名、昵称、学号"
            clearable
            @keyup.enter="loadUsers"
          >
            <template #append>
              <el-button @click="loadUsers">
                <el-icon><Search /></el-icon>
              </el-button>
            </template>
          </el-input>
        </el-form-item>
        
        <el-form-item label="用户类型">
          <el-select v-model="filters.is_admin" placeholder="全部" clearable>
            <el-option label="普通用户" :value="false" />
            <el-option label="管理员" :value="true" />
          </el-select>
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="loadUsers">搜索</el-button>
          <el-button @click="resetFilters">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <!-- 用户列表 -->
    <div class="user-table card">
      <el-table
        v-loading="loading"
        :data="users"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        
        <el-table-column prop="username" label="用户名" width="120" />
        
        <el-table-column prop="nickname" label="昵称" width="120" />
        
        <el-table-column prop="real_name" label="真实姓名" width="120" />
        
        <el-table-column prop="student_id" label="学号" width="140" />
        
        <el-table-column prop="college" label="学院" width="150" />
        
        <el-table-column prop="qq" label="QQ" width="120" />
        
        <el-table-column prop="email" label="邮箱" width="200" />
        
        <el-table-column label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="row.is_admin ? 'danger' : 'success'">
              {{ row.is_admin ? '管理员' : '普通用户' }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="created_at" label="注册时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.created_at) }}
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="editUser(row)">编辑</el-button>
            <el-button 
              size="small" 
              type="danger" 
              @click="deleteUser(row)"
              :disabled="row.id === userStore.user?.id"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadUsers"
          @current-change="loadUsers"
        />
      </div>
    </div>
    
    <!-- 创建/编辑用户对话框 -->
    <el-dialog
      v-model="showCreateDialog"
      :title="editingUser ? '编辑用户' : '添加用户'"
      width="600px"
    >
      <el-form
        ref="userFormRef"
        :model="userForm"
        :rules="userRules"
        label-width="100px"
      >
        <el-form-item label="用户名" prop="username">
          <el-input v-model="userForm.username" :disabled="!!editingUser" />
        </el-form-item>
        
        <el-form-item label="密码" prop="password" v-if="!editingUser">
          <el-input v-model="userForm.password" type="password" show-password />
        </el-form-item>
        
        <el-form-item label="真实姓名" prop="real_name">
          <el-input v-model="userForm.real_name" />
        </el-form-item>
        
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="userForm.nickname" />
        </el-form-item>
        
        <el-form-item label="学号" prop="student_id">
          <el-input v-model="userForm.student_id" />
        </el-form-item>
        
        <el-form-item label="学院" prop="college">
          <el-input v-model="userForm.college" />
        </el-form-item>
        
        <el-form-item label="QQ" prop="qq">
          <el-input v-model="userForm.qq" />
        </el-form-item>
        
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="userForm.email" />
        </el-form-item>
        
        <el-form-item label="用户类型" prop="is_admin">
          <el-switch
            v-model="userForm.is_admin"
            active-text="管理员"
            inactive-text="普通用户"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="cancelEdit">取消</el-button>
        <el-button type="primary" @click="saveUser" :loading="saving">
          {{ editingUser ? '更新' : '创建' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import api from '@/utils/api'

const userStore = useUserStore()

const loading = ref(false)
const saving = ref(false)
const showCreateDialog = ref(false)
const editingUser = ref(null)
const userFormRef = ref()

const users = ref([])
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const filters = reactive({
  keyword: '',
  is_admin: null
})

const userForm = reactive({
  username: '',
  password: '',
  real_name: '',
  nickname: '',
  student_id: '',
  college: '',
  qq: '',
  email: '',
  is_admin: false
})

const userRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  real_name: [
    { required: true, message: '请输入真实姓名', trigger: 'blur' }
  ],
  nickname: [
    { required: true, message: '请输入昵称', trigger: 'blur' }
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

const loadUsers = async () => {
  loading.value = true
  
  try {
    const params = {
      page: pagination.page,
      page_size: pagination.pageSize,
      ...filters
    }
    
    const response = await api.get('/api/admin/users', { params })
    
    if (response.data.code === 0) {
      users.value = response.data.data?.users || []
      pagination.total = response.data.data?.total || 0
    } else {
      ElMessage.error(response.data.msg)
    }
  } catch (error) {
    ElMessage.error('加载用户列表失败')
  } finally {
    loading.value = false
  }
}

const resetFilters = () => {
  filters.keyword = ''
  filters.is_admin = null
  pagination.page = 1
  loadUsers()
}

const editUser = (user) => {
  editingUser.value = user
  Object.assign(userForm, {
    username: user.username,
    password: '',
    real_name: user.real_name,
    nickname: user.nickname,
    student_id: user.student_id,
    college: user.college,
    qq: user.qq,
    email: user.email,
    is_admin: user.is_admin
  })
  showCreateDialog.value = true
}

const deleteUser = async (user) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除用户 "${user.nickname}" 吗？此操作不可恢复。`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await api.delete(`/api/admin/users/${user.id}`)
    
    if (response.data.code === 0) {
      ElMessage.success('删除成功')
      loadUsers()
    } else {
      ElMessage.error(response.data.msg)
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const saveUser = async () => {
  if (!userFormRef.value) return
  
  await userFormRef.value.validate(async (valid) => {
    if (valid) {
      saving.value = true
      
      try {
        let response
        
        if (editingUser.value) {
          // 更新用户
          const { password, ...updateData } = userForm
          response = await api.put(`/api/admin/users/${editingUser.value.id}`, updateData)
        } else {
          // 创建用户
          response = await api.post('/api/admin/users', userForm)
        }
        
        if (response.data.code === 0) {
          ElMessage.success(editingUser.value ? '更新成功' : '创建成功')
          showCreateDialog.value = false
          cancelEdit()
          loadUsers()
        } else {
          ElMessage.error(response.data.msg)
        }
      } catch (error) {
        ElMessage.error(editingUser.value ? '更新失败' : '创建失败')
      } finally {
        saving.value = false
      }
    }
  })
}

const cancelEdit = () => {
  editingUser.value = null
  showCreateDialog.value = false
  Object.assign(userForm, {
    username: '',
    password: '',
    real_name: '',
    nickname: '',
    student_id: '',
    college: '',
    qq: '',
    email: '',
    is_admin: false
  })
  userFormRef.value?.resetFields()
}

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

onMounted(() => {
  loadUsers()
})
</script>

<style lang="scss" scoped>
.user-management {
  .page-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
    
    h1 {
      font-size: 24px;
      font-weight: 600;
      color: #333;
      margin: 0;
    }
  }
  
  .filters {
    margin-bottom: 20px;
    padding: 20px;
  }
  
  .user-table {
    padding: 20px;
  }
  
  .pagination {
    margin-top: 20px;
    display: flex;
    justify-content: center;
  }
}

@media (max-width: 768px) {
  .user-management {
    .page-header {
      flex-direction: column;
      align-items: flex-start;
      gap: 16px;
    }
    
    .filters {
      .el-form {
        .el-form-item {
          margin-bottom: 16px;
        }
      }
    }
  }
}
</style>
