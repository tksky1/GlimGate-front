.PHONY: build up down restart logs clean install dev

# 项目信息
PROJECT_NAME = glimgate-front
VERSION = 1.0.0
DOCKER_IMAGE = glimgate-front
DOCKER_TAG = latest

# 安装依赖
install:
	@echo "📦 安装项目依赖..."
	npm install
	@echo "✅ 依赖安装完成"

# 开发模式
dev:
	@echo "🚀 启动开发服务器..."
	npm run dev

# 构建Docker镜像
build:
	@echo "🐳 构建Docker镜像..."
	docker compose build
	@echo "✅ Docker镜像构建完成"

# 启动Docker容器
up:
	@echo "🚀 启动Docker容器..."
	docker compose up -d
	@echo "✅ Docker容器启动完成"
	@echo "🌐 访问地址: http://localhost:20402"

# 停止Docker容器
down:
	@echo "🛑 停止Docker容器..."
	docker compose down
	@echo "✅ Docker容器已停止"

# 查看容器日志
logs:
	@echo "📋 查看容器日志..."
	docker compose logs -f

# 重新构建并启动Docker容器
restart: build down up
	@echo "✅ Docker容器已重新启动"

# 清理Docker资源
clean:
	@echo "🧹 清理Docker资源..."
	docker compose down --volumes --remove-orphans
	docker system prune -f
	@echo "✅ 清理完成"
