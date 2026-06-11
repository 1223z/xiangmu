require('dotenv').config();
const mongoose = require('mongoose');
const Teacher = require('./models/Teacher');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/teacher_hours_verify';

// 初始化示例数据
const sampleTeachers = [
  {
    name: '张明',
    department: '计算机学院',
    title: '副教授',
    courses: [
      { name: '数据结构', lastTermHours: 48, thisTermHours: 48, checked: true },
      { name: '算法设计', lastTermHours: 32, thisTermHours: 32, checked: false },
      { name: '程序设计基础', lastTermHours: 64, thisTermHours: 64, checked: true }
    ],
    warning: ''
  },
  {
    name: '李华',
    department: '数学学院',
    title: '教授',
    courses: [
      { name: '高等数学', lastTermHours: 96, thisTermHours: 96, checked: true },
      { name: '线性代数', lastTermHours: 48, thisTermHours: 48, checked: true },
      { name: '概率论', lastTermHours: 32, thisTermHours: 32, checked: false }
    ],
    warning: ''
  },
  {
    name: '王芳',
    department: '物理学院',
    title: '讲师',
    courses: [
      { name: '大学物理', lastTermHours: 64, thisTermHours: 64, checked: false },
      { name: '物理实验', lastTermHours: 32, thisTermHours: 32, checked: false }
    ],
    warning: '课时数据需要核实'
  },
  {
    name: '赵强',
    department: '外国语学院',
    title: '副教授',
    courses: [
      { name: '大学英语', lastTermHours: 48, thisTermHours: 48, checked: true },
      { name: '英语写作', lastTermHours: 32, thisTermHours: 32, checked: false },
      { name: '英语口语', lastTermHours: 24, thisTermHours: 24, checked: false }
    ],
    warning: ''
  },
  {
    name: '刘洋',
    department: '经济管理学院',
    title: '教授',
    courses: [
      { name: '微观经济学', lastTermHours: 48, thisTermHours: 48, checked: true },
      { name: '宏观经济学', lastTermHours: 48, thisTermHours: 48, checked: true },
      { name: '统计学', lastTermHours: 32, thisTermHours: 32, checked: true }
    ],
    warning: ''
  },
  {
    name: '陈静',
    department: '艺术学院',
    title: '讲师',
    courses: [
      { name: '美术基础', lastTermHours: 64, thisTermHours: 64, checked: false },
      { name: '设计原理', lastTermHours: 48, thisTermHours: 48, checked: false }
    ],
    warning: ''
  },
  {
    name: '周伟',
    department: '化学学院',
    title: '副教授',
    courses: [
      { name: '有机化学', lastTermHours: 48, thisTermHours: 48, checked: false },
      { name: '化学实验', lastTermHours: 32, thisTermHours: 32, checked: false },
      { name: '分析化学', lastTermHours: 32, thisTermHours: 32, checked: false }
    ],
    warning: '实验课时统计异常'
  },
  {
    name: '吴敏',
    department: '生物学院',
    title: '教授',
    courses: [
      { name: '细胞生物学', lastTermHours: 48, thisTermHours: 48, checked: true },
      { name: '遗传学', lastTermHours: 32, thisTermHours: 32, checked: true },
      { name: '生物实验', lastTermHours: 32, thisTermHours: 32, checked: true }
    ],
    warning: ''
  }
];

async function initDatabase() {
  try {
    console.log('正在连接 MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB 连接成功');

    // 检查是否已有数据
    const existingCount = await Teacher.countDocuments();
    
    if (existingCount > 0) {
      console.log(`数据库已有 ${existingCount} 条教师记录`);
      console.log('如需重新初始化，请先清空数据库');
      process.exit(0);
    }

    // 创建教师数据
    console.log('正在初始化示例数据...');
    
    for (const teacherData of sampleTeachers) {
      const teacher = new Teacher(teacherData);
      teacher.calculateHours();
      await teacher.save();
      console.log(`已创建教师: ${teacher.name} (${teacher.status})`);
    }

    const finalCount = await Teacher.countDocuments();
    console.log(`\n初始化完成！共创建 ${finalCount} 条教师记录`);
    
    process.exit(0);
  } catch (error) {
    console.error('初始化失败:', error.message);
    process.exit(1);
  }
}

initDatabase();