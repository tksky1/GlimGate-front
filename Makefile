.PHONY:build up down

# 项目信息
PROJECT_NAME = glimgate-front
VERSION = 1.0.0
DOCKER_IMAGE = glimgate-front
DOCKER_TAG = latest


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

# 重新构建并启动Docker容器
restart: build down up
	@echo "✅ Docker容器已重新启动"
