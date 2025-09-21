# 微光工作室GlimGate招新门户前端

基于Vue 3 + Element Plus构建的现代化招新门户前端应用。

## 功能特性

### 用户管理
- 用户注册/登录
- JWT身份认证
- 个人资料管理
- 管理员用户管理

### 题目提交
- 多技术方向支持
- 题目列表和详情查看
- 提交点管理
- 作业提交和查看

### 管理员功能
- 用户管理（增删查改）
- 技术方向管理
- 题目和提交点管理
- 评分管理
- 数据统计面板

### 排行榜
- 实时排行榜展示
- 按技术方向筛选
- 统计信息展示

## 技术栈

- **前端框架**: Vue 3
- **UI组件库**: Element Plus
- **状态管理**: Pinia
- **路由管理**: Vue Router
- **HTTP客户端**: Axios
- **构建工具**: Vite
- **样式**: SCSS
- **容器化**: Docker

## 项目结构

```
src/
├── components/          # 公共组件
├── views/              # 页面组件
│   ├── auth/           # 认证相关页面
│   ├── admin/          # 管理员页面
│   ├── problems/       # 题目相关页面
│   ├── submissions/    # 提交相关页面
│   ├── ranking/        # 排行榜页面
│   └── user/           # 用户相关页面
├── stores/             # Pinia状态管理
├── router/             # 路由配置
├── utils/              # 工具函数
└── styles/             # 样式文件
```

## 开发环境要求

- Node.js >= 18.0.0
- npm >= 8.0.0

## 快速开始

### 本地开发

1. 安装依赖
```bash
npm install
```

2. 启动开发服务器
```bash
npm run dev
```

3. 访问应用
```
http://localhost:20402
```

### Docker部署

1. 构建镜像
```bash
make build
```

2. 启动容器
```bash
make up
```

3. 访问应用
```
http://localhost:20402
```

## API接口

后端API地址：`http://localhost:20401`

### 认证接口
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/register` - 用户注册

### 用户接口
- `GET /api/user/profile` - 获取用户信息
- `GET /api/admin/users` - 获取用户列表（管理员）
- `PUT /api/admin/users/{id}` - 更新用户信息（管理员）
- `DELETE /api/admin/users/{id}` - 删除用户（管理员）

### 题目接口
- `GET /api/problems` - 获取题目列表
- `GET /api/problems/{id}` - 获取题目详情
- `POST /api/admin/problems` - 创建题目（管理员）
- `PUT /api/admin/problems/{id}` - 更新题目（管理员）
- `DELETE /api/admin/problems/{id}` - 删除题目（管理员）

### 提交接口
- `POST /api/submissions` - 创建提交
- `GET /api/submissions/my` - 获取我的提交列表
- `GET /api/submissions/{id}` - 获取提交详情
- `DELETE /api/submissions/{id}` - 删除提交

### 评分接口
- `POST /api/admin/scores` - 创建评分（管理员）
- `GET /api/admin/scores/my` - 获取我的评分记录（管理员）
- `PUT /api/admin/scores/{id}` - 更新评分（管理员）
- `DELETE /api/admin/scores/{id}` - 删除评分（管理员）

### 排行榜接口
- `GET /api/ranking` - 获取排行榜

## 环境配置

### 开发环境
```javascript
// vite.config.js
export default defineConfig({
  server: {
    port: 20402,
    proxy: {
      '/api': {
        target: 'http://localhost:20401',
        changeOrigin: true
      }
    }
  }
})
```

### 生产环境
```nginx
# nginx.conf
location /api/ {
    proxy_pass http://host.docker.internal:20401;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

## 构建和部署

### 本地构建
```bash
npm run build
```

### Docker构建
```bash
# 使用 Makefile（推荐）
make build          # 完整构建（无缓存）
make build-fast     # 快速构建（使用缓存）

# 或直接使用 docker compose
docker compose build
```

### Docker Compose部署
```bash
# 使用 Makefile（推荐）
make up

# 或直接使用 docker compose
docker compose up -d
```

## 故障排除

### 常见问题

1. **Docker Compose 版本警告**
   ```
   WARN: the attribute `version` is obsolete
   ```
   **解决方案**: 已移除 `docker-compose.yml` 中的 `version` 字段

2. **npm ci 安装失败**
   ```
   npm error The npm ci command can only install with an existing package-lock.json
   ```
   **解决方案**: 已改用 `npm install` 命令，并优化了 Dockerfile

3. **构建过程中依赖安装失败**
   **解决方案**: 
   ```bash
   # 清理并重新构建
   make clean
   make build
   ```

4. **端口冲突**
   **解决方案**: 确保端口 20402 未被占用
   ```bash
   # 检查端口占用
   lsof -i :20402
   ```

### 调试命令

```bash
# 查看容器日志
make logs

# 进入容器调试
docker compose exec glimgate-front sh

# 清理所有资源
make clean
```

## 许可证

MIT License

## 贡献

欢迎提交Issue和Pull Request来改进项目。

## 联系方式

如有问题，请联系GlimGate工作室。
