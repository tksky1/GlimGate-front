# 使用官方Node.js镜像作为构建环境
FROM node:18-alpine AS builder

# 设置工作目录
WORKDIR /app

# 复制package.json
COPY package.json ./

# 清理npm缓存并安装依赖
RUN npm cache clean --force && \
    npm install --no-optional --no-audit --no-fund

# 复制源代码
COPY . .

# 构建应用
RUN npm run build

# 使用nginx镜像作为生产环境
FROM nginx:alpine

# 复制构建好的文件到nginx目录
COPY --from=builder /app/dist /usr/share/nginx/html

# 复制nginx配置文件
COPY nginx.conf /etc/nginx/nginx.conf

# 暴露端口
EXPOSE 20402

# 启动nginx
CMD ["nginx", "-g", "daemon off;"]
