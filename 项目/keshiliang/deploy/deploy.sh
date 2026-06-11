#!/bin/bash

# 教师课时核对系统一键部署脚本
# 使用方法: bash deploy.sh [项目目录]

set -e

PROJECT_DIR=${1:-"/var/www/teacher-hours-verify"}
REPO_URL=${2:-""}  # 如果从 Git 仓库部署，填写仓库地址

echo "========================================="
echo "教师课时核对系统 - 一键部署"
echo "========================================="
echo "部署目录: $PROJECT_DIR"
echo ""

# 创建部署目录
echo "[1/7] 创建部署目录..."
mkdir -p $PROJECT_DIR
mkdir -p $PROJECT_DIR/server
mkdir -p $PROJECT_DIR/client
mkdir -p $PROJECT_DIR/logs

# 如果提供了 Git 仓库地址，从仓库克隆
if [ -n "$REPO_URL" ]; then
  echo "[2/7] 从 Git 仓库克隆代码..."
  git clone $REPO_URL $PROJECT_DIR
else
  echo "[2/7] 复制本地代码到部署目录..."
  # 假设脚本在项目根目录运行
  SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
  
  cp -r $PROJECT_ROOT/server/* $PROJECT_DIR/server/
  cp -r $PROJECT_ROOT/client/* $PROJECT_DIR/client/
  cp -r $PROJECT_ROOT/deploy/* $PROJECT_DIR/deploy/
fi

# 安装后端依赖
echo "[3/7] 安装后端依赖..."
cd $PROJECT_DIR/server
npm install --production

# 配置环境变量
echo "[4/7] 配置环境变量..."
if [ ! -f "$PROJECT_DIR/server/.env" ]; then
  cat > $PROJECT_DIR/server/.env <<EOF
PORT=3000
MONGODB_URI=mongodb://localhost:27017/teacher_hours_verify
NODE_ENV=production
EOF
  echo "已创建 .env 配置文件"
else
  echo ".env 配置文件已存在"
fi

# 初始化数据库
echo "[5/7] 初始化数据库..."
cd $PROJECT_DIR/server
node init-db.js || echo "数据库初始化跳过（可能已有数据）"

# 配置 Nginx
echo "[6/7] 配置 Nginx..."
NGINX_CONF="/etc/nginx/conf.d/teacher-hours.conf"

cat > $NGINX_CONF <<EOF
server {
    listen 80;
    server_name _;
    
    # 前端静态文件
    location / {
        root $PROJECT_DIR/client;
        index index.html;
        try_files \$uri \$uri/ /index.html;
    }
    
    # 后端 API 反向代理
    location /api {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_cache_bypass \$http_upgrade;
    }
    
    # 日志
    access_log $PROJECT_DIR/logs/access.log;
    error_log $PROJECT_DIR/logs/error.log;
}
EOF

# 测试 Nginx 配置
nginx -t && systemctl reload nginx
echo "Nginx 配置完成"

# 使用 PM2 启动后端服务
echo "[7/7] 使用 PM2 启动后端服务..."
cd $PROJECT_DIR/server
pm2 delete teacher-hours-api || true
pm2 start app.js --name teacher-hours-api
pm2 save
pm2 startup | tail -5 | bash || true

echo ""
echo "========================================="
echo "部署完成！"
echo "========================================="
echo ""
echo "服务状态:"
pm2 list
echo ""
echo "访问地址:"
echo "  http://服务器IP地址"
echo ""
echo "常用命令:"
echo "  查看日志: pm2 logs teacher-hours-api"
echo "  重启服务: pm2 restart teacher-hours-api"
echo "  停止服务: pm2 stop teacher-hours-api"
echo "  查看状态: pm2 status"
echo ""
echo "数据库管理:"
echo "  连接数据库: mongo teacher_hours_verify"
echo "  查看教师: db.teachers.find().pretty()"
echo ""