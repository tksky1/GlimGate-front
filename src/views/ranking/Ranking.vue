<template>
  <div class="ranking">
    <NavBar />
    <div class="page-content">
      <div class="page-header">
        <h1>排行榜</h1>
        <p>看看谁是最优秀的技术达人</p>
      </div>
    
    <!-- 方向选择 -->
    <div class="direction-selector card">
      <div class="selector-header">
        <h3>选择技术方向</h3>
      </div>
      <div class="direction-tabs">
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
    
    <!-- 排行榜内容 -->
    <div class="ranking-content">
      <div v-if="loading" class="loading-container">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>加载中...</span>
      </div>
      
      <div v-else-if="rankingData.length === 0" class="empty-state">
        <el-icon class="empty-icon"><Trophy /></el-icon>
        <p class="empty-text">暂无排行榜数据</p>
      </div>
      
      <div v-else class="ranking-list">
        <!-- 前三名特殊展示 -->
        <div class="top-three">
          <div v-if="rankingData[1]" class="second-place">
            <div class="rank-card">
              <div class="rank-number">2</div>
              <div class="rank-info">
                <h3>{{ rankingData[1].nickname }}</h3>
                <div class="rank-score">{{ rankingData[1].score }} 分</div>
              </div>
              <div class="rank-medal">
                <el-icon size="32"><Medal /></el-icon>
              </div>
            </div>
          </div>
          
          <div v-if="rankingData[0]" class="first-place">
            <div class="rank-card champion">
              <div class="rank-number">1</div>
              <div class="rank-info">
                <h2>{{ rankingData[0].nickname }}</h2>
                <div class="rank-score">{{ rankingData[0].score }} 分</div>
              </div>
              <div class="rank-medal">
                <el-icon size="40"><Trophy /></el-icon>
              </div>
            </div>
          </div>
          
          <div v-if="rankingData[2]" class="third-place">
            <div class="rank-card">
              <div class="rank-number">3</div>
              <div class="rank-info">
                <h3>{{ rankingData[2].nickname }}</h3>
                <div class="rank-score">{{ rankingData[2].score }} 分</div>
              </div>
              <div class="rank-medal">
                <el-icon size="32"><Medal /></el-icon>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 其他排名 -->
        <div class="other-ranks">
          <div
            v-for="(item, index) in rankingData.slice(3)"
            :key="item.user_id"
            class="rank-item"
          >
            <div class="rank-position">{{ index + 4 }}</div>
            <div class="rank-user">
              <div class="user-avatar">
                {{ item.nickname.charAt(0) }}
              </div>
              <div class="user-info">
                <h4>{{ item.nickname }}</h4>
                <span class="user-score">{{ item.score }} 分</span>
              </div>
            </div>
            <div class="rank-badge">
              <el-tag :type="getRankType(index + 4)" size="small">
                {{ getRankText(index + 4) }}
              </el-tag>
            </div>
          </div>
        </div>
      </div>
    </div>
    

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Loading, Trophy, Medal, User, Star, TrendCharts, Document } from '@element-plus/icons-vue'
import NavBar from '@/components/NavBar.vue'
import api from '@/utils/api'

const loading = ref(false)
const directions = ref([])
const rankingData = ref([])
const selectedDirection = ref(null)

const totalParticipants = computed(() => rankingData.value.length)
const averageScore = computed(() => {
  if (rankingData.value.length === 0) return 0
  const total = rankingData.value.reduce((sum, item) => sum + item.score, 0)
  return Math.round(total / rankingData.value.length)
})
const highestScore = computed(() => {
  if (rankingData.value.length === 0) return 0
  return Math.max(...rankingData.value.map(item => item.score))
})
const totalSubmissions = computed(() => {
  // 这里可以根据实际需求计算总提交数
  return rankingData.value.reduce((sum, item) => sum + (item.submissions || 0), 0)
})

const loadDirections = async () => {
  try {
    const response = await api.get('/api/directions')
    if (response.data.code === 0) {
      directions.value = response.data.data || []
      // 默认选择第一个方向
      if (directions.value.length > 0) {
        selectedDirection.value = directions.value[0].id
      }
    }
  } catch (error) {
    ElMessage.error('加载技术方向失败')
  }
}

const loadRanking = async () => {
  loading.value = true
  
  try {
    const params = {
      limit: 50
    }
    
    if (selectedDirection.value) {
      params.direction_id = selectedDirection.value
    }
    
    const response = await api.get('/api/ranking', { params })
    
    if (response.data.code === 0) {
      rankingData.value = response.data.data || []
    } else {
      ElMessage.error(response.data.msg)
    }
  } catch (error) {
    ElMessage.error('加载排行榜失败')
  } finally {
    loading.value = false
  }
}

const selectDirection = (directionId) => {
  selectedDirection.value = directionId
  loadRanking()
}

const getRankType = (position) => {
  if (position <= 3) return 'danger'
  if (position <= 10) return 'warning'
  if (position <= 20) return 'success'
  return 'info'
}

const getRankText = (position) => {
  if (position <= 3) return '前三名'
  if (position <= 10) return '前十名'
  if (position <= 20) return '前二十名'
  return '其他'
}

onMounted(async () => {
  await loadDirections()
  // 确保在加载完方向后再加载排行榜，此时已经选择了第一个方向
  if (selectedDirection.value) {
    loadRanking()
  }
})
</script>

<style lang="scss" scoped>
.ranking {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.page-content {
  flex: 1;
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
  width: 100%;
}

.ranking {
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
  
  .direction-selector {
    margin-bottom: 30px;
    padding: 20px;
    
    .selector-header {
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
  
  .ranking-content {
    margin-bottom: 30px;
  }
  
  .ranking-list {
    .top-three {
      display: flex;
      justify-content: center;
      align-items: flex-end;
      gap: 20px;
      margin-bottom: 40px;
      padding: 40px 20px;
      background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
      border-radius: 16px;
      
      .rank-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 24px;
        background: white;
        border-radius: 12px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
        transition: all 0.3s ease;
        
        &:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
        }
        
        &.champion {
          background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
          transform: scale(1.1);
          
          .rank-number {
            color: #b8860b;
          }
          
          .rank-info h2 {
            color: #b8860b;
          }
          
          .rank-score {
            color: #b8860b;
          }
        }
        
        .rank-number {
          font-size: 48px;
          font-weight: 700;
          color: #667eea;
          margin-bottom: 12px;
        }
        
        .rank-info {
          text-align: center;
          margin-bottom: 16px;
          
          h2, h3 {
            margin: 0 0 8px 0;
            color: #333;
          }
          
          h2 {
            font-size: 20px;
          }
          
          h3 {
            font-size: 18px;
          }
          
          .rank-score {
            font-size: 16px;
            font-weight: 600;
            color: #67c23a;
          }
        }
        
        .rank-medal {
          color: #ffd700;
        }
      }
      
      .first-place {
        order: 2;
      }
      
      .second-place {
        order: 1;
      }
      
      .third-place {
        order: 3;
      }
    }
    
    .other-ranks {
      .rank-item {
        display: flex;
        align-items: center;
        padding: 16px 20px;
        background: white;
        border-radius: 8px;
        margin-bottom: 12px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        transition: all 0.3s ease;
        
        &:hover {
          transform: translateX(4px);
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
        }
        
        .rank-position {
          font-size: 24px;
          font-weight: 700;
          color: #667eea;
          width: 60px;
          text-align: center;
        }
        
        .rank-user {
          flex: 1;
          display: flex;
          align-items: center;
          gap: 16px;
          
          .user-avatar {
            width: 48px;
            height: 48px;
            border-radius: 50%;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 18px;
            font-weight: 600;
          }
          
          .user-info {
            h4 {
              font-size: 16px;
              font-weight: 600;
              color: #333;
              margin: 0 0 4px 0;
            }
            
            .user-score {
              color: #67c23a;
              font-weight: 600;
            }
          }
        }
        
        .rank-badge {
          margin-left: 16px;
        }
      }
    }
  }
  
  .stats-section {
    padding: 24px;
    
    .stats-header {
      margin-bottom: 20px;
      
      h3 {
        font-size: 18px;
        font-weight: 600;
        color: #333;
        margin: 0;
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
      padding: 16px;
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
  }
}

@media (max-width: 768px) {
  .ranking {
    .top-three {
      flex-direction: column;
      align-items: center;
      gap: 16px;
      
      .first-place {
        order: 1;
      }
      
      .second-place {
        order: 2;
      }
      
      .third-place {
        order: 3;
      }
      
      .rank-card.champion {
        transform: none;
      }
    }
    
    .other-ranks {
      .rank-item {
        .rank-position {
          font-size: 20px;
          width: 40px;
        }
        
        .rank-user {
          gap: 12px;
          
          .user-avatar {
            width: 40px;
            height: 40px;
            font-size: 16px;
          }
        }
      }
    }
    
    .stats-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }
}
</style>
