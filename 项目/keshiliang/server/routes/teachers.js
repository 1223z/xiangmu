const express = require('express');
const router = express.Router();
const Teacher = require('../models/Teacher');

// GET /api/teachers - 获取教师列表（支持 status 筛选、name 搜索）
router.get('/', async (req, res) => {
  try {
    const { status, name } = req.query;
    let query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (name) {
      query.name = { $regex: name, $options: 'i' };
    }
    
    const teachers = await Teacher.find(query).sort({ createdAt: -1 });
    res.json({
      success: true,
      data: teachers,
      count: teachers.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// GET /api/teachers/:id - 获取单个教师详情
router.get('/:id', async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id);
    
    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: '教师不存在'
      });
    }
    
    res.json({
      success: true,
      data: teacher
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// POST /api/teachers - 新增教师
router.post('/', async (req, res) => {
  try {
    const { name, department, title, courses, warning } = req.body;
    
    const teacher = new Teacher({
      name,
      department,
      title,
      courses: courses || [],
      warning: warning || ''
    });
    
    teacher.calculateHours();
    await teacher.save();
    
    res.status(201).json({
      success: true,
      data: teacher,
      message: '教师创建成功'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// PUT /api/teachers/:id - 更新教师信息
router.put('/:id', async (req, res) => {
  try {
    const { name, department, title, courses, warning } = req.body;
    
    const teacher = await Teacher.findById(req.params.id);
    
    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: '教师不存在'
      });
    }
    
    if (name !== undefined) teacher.name = name;
    if (department !== undefined) teacher.department = department;
    if (title !== undefined) teacher.title = title;
    if (courses !== undefined) teacher.courses = courses;
    if (warning !== undefined) teacher.warning = warning;
    
    teacher.calculateHours();
    await teacher.save();
    
    res.json({
      success: true,
      data: teacher,
      message: '教师信息更新成功'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// DELETE /api/teachers/:id - 删除教师
router.delete('/:id', async (req, res) => {
  try {
    const teacher = await Teacher.findByIdAndDelete(req.params.id);
    
    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: '教师不存在'
      });
    }
    
    res.json({
      success: true,
      message: '教师删除成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;