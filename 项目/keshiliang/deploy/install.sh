#!/bin/bash

# 阿里云 ECS 服务器环境安装脚本
# 使用方法: sudo bash install.sh

set -e

echo "========================================="
echo "教师课时核对系统 - 服务器环境安装"
echo "========================================="

# 检查是否为 root 用户
if [ "$EUID" -ne 0 ]; then 
  echo "请使用 root 权限运行此脚本"
  echo "sudo bash install.sh"
  exit 1
fi

# 更新系统
echo "[1/6] 更新系统软件包..."
yum update -y || apt update && apt upgrade -y

# 安装 Node.js
echo "[2/6] 安装 Node.js 18..."
if command -v node &> /dev/null; then
  echo "Node.js 已安装: $(node -v)"
else
  # CentOS/RHEL
  if command -v yum &> /dev/null; then
    curl -fsSL https://rpm.nodesource.com/setup_18.x | bash -
    yum install -y nodejs
  # Ubuntu/Debian
  elif command -v apt &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
    apt install -y nodejs
  fi
  echo "Node.js 安装完成: $(node -v)"
fi

# 安装 MongoDB
echo "[3/6] 安装 MongoDB..."
if command -v mongod &> /dev/null; then
  echo "MongoDB 已安装"
else
  # CentOS/RHEL 7
  if command -v yum &> /dev/null; then
    cat > /etc/yum.repos.d/mongodb-org-6.0.repo <<EOF
[mongodb-org-6.0]
name=MongoDB Repository
baseurl=https://repo.mongodb.org/yum/redhat/\$releasever/mongodb-org/6.0/x86_64/
gpgcheck=1
enabled=1
gpgkey=https://www.mongodb.org/static/pgp/server-6.0.asc
EOF
    yum install -y mongodb-org
  # Ubuntu/Debian
  elif command -v apt &> /dev/null; then
    wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | apt-key add -
    echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/6.0 multiverse" | tee /etc/apt/sources.list.d/mongodb-org-6.0.list
    apt update
    apt install -y mongodb-org
  fi
  
  # 启动 MongoDB
  systemctl start mongod
  systemctl enable mongod
  echo "MongoDB 安装完成并已启动"
fi

# 安装 Nginx
echo "[4/6] 安装 Nginx..."
if command -v nginx &> /dev/null; then
  echo "Nginx 已安装"
else
  if command -v yum &> /dev/null; then
    yum install -y nginx
  elif command -v apt &> /dev/null; then
    apt install -y nginx
  fi
  
  systemctl start nginx
  systemctl enable nginx
  echo "Nginx 安装完成并已启动"
fi

# 安装 PM2
echo "[5/6] 安装 PM2..."
if command -v pm2 &> /dev/null; then
  echo "PM2 已安装"
else
  npm install -g pm2
  echo "PM2 安装完成"
fi

# 安装 Git
echo "[6/6] 安装 Git..."
if command -v git &> /dev/null; then
  echo "Git 已安装"
else
  if command -v yum &> /dev/null; then
    yum install -y git
  elif command -v apt &> /dev/null; then
    apt install -y git
  fi
  echo "Git 安装完成"
fi

# 配置防火墙（阿里云安全组需要单独配置）
echo "配置防火墙..."
if command -v firewall-cmd &> /dev/null; then
  firewall-cmd --permanent --add-port=80/tcp
  firewall-cmd --permanent --add-port=443/tcp
  firewall-cmd --permanent --add-port=3000/tcp
  firewall-cmd --reload
  echo "防火墙规则已添加"
fi

echo ""
echo "========================================="
echo "环境安装完成！"
echo "========================================="
echo ""
echo "已安装组件:"
echo "  - Node.js: $(node -v)"
echo "  - npm: $(npm -v)"
echo "  - MongoDB: $(mongod --version | head -1)"
echo "  - Nginx: $(nginx -v 2>&1)"
echo "  - PM2: $(pm2 -v)"
echo "  - Git: $(git --version)"
echo ""
echo "下一步: 运行部署脚本"
echo "  bash deploy/deploy.sh"
echo ""