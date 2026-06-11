# 教师课时核对系统

一个完整的教师课时核对系统，支持阿里云 ECS 一键部署。

## 项目结构

```
teacher-hours-verify/
├── server/                    # 后端服务
│   ├── package.json          # 依赖配置
│   ├── app.js               # 入口文件
│   ├── init-db.js           # 数据库初始化脚本
│   ├── .env                 # 环境变量配置
│   ├── config/
│   │   └── db.js            # MongoDB 连接配置
│   ├── models/
│   │   ├── Teacher.js       # 教师模型
│   │   └── Course.js        # 课程模型
│   └── routes/
│       ├── teachers.js       # 教师 CRUD 路由
│       └── verify.js        # 核对路由
├── client/                    # 前端页面
│   └── index.html           # 单页面应用
├── deploy/                    # 部署脚本
│   ├── install.sh           # 服务器环境安装脚本
│   ├── deploy.sh            # 一键部署脚本
│   └── nginx.conf           # Nginx 配置模板
└── README.md                  # 部署文档
```

## 功能特性

- 教师信息管理（增删改查）
- 课程课时核对
- 状态筛选和搜索
- 进度可视化
- 异常提醒
- 统计概览

## 技术栈

- **后端**: Node.js + Express + MongoDB
- **前端**: Pure HTML/CSS/JavaScript
- **部署**: Nginx + PM2
- **服务器**: 阿里云 ECS

---

## 阿里云 ECS 一键部署

### 准备工作

1. 购买阿里云 ECS 服务器
   - 推荐配置：2核4G，CentOS 7 或 Ubuntu 20.04
   - 记录服务器公网 IP 地址

2. 配置安全组规则
   - 添加入方向规则：
     - 端口 80（HTTP）
     - 端口 443（HTTPS，可选）
     - 端口 22（SSH）

3. SSH 连接服务器
   ```bash
   ssh root@服务器IP地址
   ```

### 一键安装环境

将项目上传到服务器后，运行环境安装脚本：

```bash
# 上传项目到服务器（方法一：使用 scp）
scp -r teacher-hours-verify root@服务器IP:/root/

# 上传项目到服务器（方法二：使用 Git）
git clone https://your-repo-url.git /root/teacher-hours-verify

# 进入项目目录
cd /root/teacher-hours-verify

# 运行环境安装脚本（需要 root 权限）
sudo bash deploy/install.sh
```

安装脚本会自动安装：
- Node.js 18
- MongoDB 6.0
- Nginx
- PM2
- Git

### 一键部署应用

环境安装完成后，运行部署脚本：

```bash
# 运行一键部署脚本
bash deploy/deploy.sh
```

部署脚本会自动：
1. 创建部署目录 `/var/www/teacher-hours-verify`
2. 复制项目文件
3. 安装后端依赖
4. 配置环境变量
5. 初始化数据库（插入示例数据）
6. 配置 Nginx 反向代理
7. 使用 PM2 启动服务

### 验证部署

部署完成后，访问系统：

```
http://服务器IP地址
```

你应该能看到教师课时核对系统界面，包含 8 个示例教师数据。

---

## 手动部署步骤

如果需要手动部署，按以下步骤操作：

### 1. 安装 Node.js

```bash
# CentOS
curl -fsSL https://rpm.nodesource.com/setup_18.x | bash -
yum install -y nodejs

# Ubuntu
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs
```

### 2. 安装 MongoDB

```bash
# CentOS 7
cat > /etc/yum.repos.d/mongodb-org-6.0.repo <<EOF
[mongodb-org-6.0]
name=MongoDB Repository
baseurl=https://repo.mongodb.org/yum/redhat/\$releasever/mongodb-org/6.0/x86_64/
gpgcheck=1
enabled=1
gpgkey=https://www.mongodb.org/static/pgp/server-6.0.asc
EOF
yum install -y mongodb-org
systemctl start mongod
systemctl enable mongod

# Ubuntu
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/6.0 multiverse" | tee /etc/apt/sources.list.d/mongodb-org-6.0.list
apt update
apt install -y mongodb-org
systemctl start mongod
systemctl enable mongod
```

### 3. 安装 Nginx 和 PM2

```bash
# 安装 Nginx
yum install -y nginx  # CentOS
apt install -y nginx  # Ubuntu
systemctl start nginx
systemctl enable nginx

# 安装 PM2
npm install -g pm2
```

### 4. 部署应用代码

```bash
# 创建部署目录
mkdir -p /var/www/teacher-hours-verify

# 复制代码
cp -r server /var/www/teacher-hours-verify/
cp -r client /var/www/teacher-hours-verify/

# 安装依赖
cd /var/www/teacher-hours-verify/server
npm install --production
```

### 5. 配置环境变量

```bash
cat > /var/www/teacher-hours-verify/server/.env <<EOF
PORT=3000
MONGODB_URI=mongodb://localhost:27017/teacher_hours_verify
NODE_ENV=production
EOF
```

### 6. 初始化数据库

```bash
cd /var/www/teacher-hours-verify/server
node init-db.js
```

### 7. 配置 Nginx

```bash
# 复制 Nginx 配置
cp deploy/nginx.conf /etc/nginx/conf.d/teacher-hours.conf

# 修改配置中的路径（如果需要）
sed -i 's|/var/www/teacher-hours-verify|你的实际路径|g' /etc/nginx/conf.d/teacher-hours.conf

# 测试并重启 Nginx
nginx -t
systemctl reload nginx
```

### 8. 启动后端服务

```bash
cd /var/www/teacher-hours-verify/server
pm2 start app.js --name teacher-hours-api
pm2 save
pm2 startup
```

---

## 常用运维命令

### PM2 服务管理

```bash
# 查看服务状态
pm2 status

# 查看日志
pm2 logs teacher-hours-api

# 重启服务
pm2 restart teacher-hours-api

# 停止服务
pm2 stop teacher-hours-api

# 删除服务
pm2 delete teacher-hours-api

# 监控面板
pm2 monit
```

### Nginx 管理

```bash
# 测试配置
nginx -t

# 重启 Nginx
systemctl reload nginx

# 查看 Nginx 状态
systemctl status nginx

# 查看 Nginx 日志
tail -f /var/log/nginx/error.log
```

### MongoDB 管理

```bash
# 连接数据库
mongo teacher_hours_verify

# 查看所有教师
db.teachers.find().pretty()

# 查看统计
db.teachers.countDocuments({status: "verified"})

# 清空数据（谨慎使用）
db.teachers.deleteMany({})
```

---

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/teachers` | 获取教师列表（支持 status/name 筛选） |
| GET | `/api/teachers/:id` | 获取单个教师详情 |
| POST | `/api/teachers` | 新增教师 |
| PUT | `/api/teachers/:id` | 更新教师信息 |
| DELETE | `/api/teachers/:id` | 删除教师 |
| POST | `/api/teachers/:id/verify` | 提交核对 |
| GET | `/api/statistics` | 获取统计概览 |

---

## 数据模型

### Teacher

```javascript
{
  name: String,           // 姓名
  department: String,     // 院系
  title: String,          // 职称
  totalHours: Number,     // 总课时
  verifiedHours: Number,  // 已核对课时
  status: String,         // pending/verified/warning
  courses: [{
    name: String,
    lastTermHours: Number,
    thisTermHours: Number,
    checked: Boolean
  }],
  warning: String,        // 警告信息
  createdAt: Date
}
```

---

## 本地开发

```bash
# 安装依赖
cd server
npm install

# 启动 MongoDB（本地）
mongod --dbpath /data/db

# 启动开发服务器
npm run dev

# 初始化示例数据
node init-db.js

# 访问前端
# 直接打开 client/index.html
# 或访问 http://localhost:3000（如果配置了静态文件服务）
```

---

## 安全建议

1. **修改 MongoDB 认证**
   ```bash
   # 创建管理员用户
   mongo
   use admin
   db.createUser({
     user: "admin",
     pwd: "your-password",
     roles: ["root"]
   })
   
   # 启用认证
   # 编辑 /etc/mongod.conf
   security:
     authorization: enabled
   
   # 重启 MongoDB
   systemctl restart mongod
   ```

2. **配置防火墙**
   ```bash
   # 只开放必要端口
   firewall-cmd --permanent --add-port=80/tcp
   firewall-cmd --permanent --add-port=443/tcp
   firewall-cmd --reload
   ```

3. **启用 HTTPS**
   ```bash
   # 安装 certbot
   yum install -y certbot python3-certbot-nginx
   
   # 获取证书
   certbot --nginx -d your-domain.com
   
   # 自动续期
   certbot renew --dry-run
   ```

---

## 故障排查

### 后端服务无法启动

```bash
# 检查日志
pm2 logs teacher-hours-api

# 检查 MongoDB 连接
mongo --eval "db.version()"

# 检查端口占用
netstat -tlnp | grep 3000
```

### 前端无法访问 API

```bash
# 检查 Nginx 配置
nginx -t

# 检查 Nginx 日志
tail -f /var/log/nginx/error.log

# 检查后端服务
curl http://localhost:3000/api/teachers
```

### 数据库连接失败

```bash
# 检查 MongoDB 状态
systemctl status mongod

# 检查 MongoDB 日志
tail -f /var/log/mongodb/mongod.log

# 重启 MongoDB
systemctl restart mongod
```

---

## 许可证

MIT License