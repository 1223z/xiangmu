const express = require('express');
const router = express.Router();
const Teacher = require('../models/Teacher');

// POST /api/teachers/:id/verify - 提交核对（更新课程勾选状态）
router.post('/teachers/:id/verify', async (req, res) => {
  try {
    const { courseUpdates } = req.body; // courseUpdates: [{ courseIndex, checked }]
    
    const teacher = await Teacher.findById(req.params.id);
    
    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: '教师不存在'
      });
    }
    
    // 更新课程勾选状态
    if (courseUpdates && Array.isArray(courseUpdates)) {
      courseUpdates.forEach(update => {
        if (update.courseIndex >= 0 && update.courseIndex < teacher.courses.length) {
          teacher.courses[update.courseIndex].checked = update.checked;
        }
      });
    }
    
    teacher.calculateHours();
    await teacher.save();
    
    res.json({
      success: true,
      data: teacher,
      message: '核对提交成功'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// GET /api/statistics - 获取统计概览
router.get('/statistics', async (req, res) => {
  try {
    const totalTeachers = await Teacher.countDocuments();
    const verifiedTeachers = await Teacher.countDocuments({ status: 'verified' });
    const pendingTeachers = await Teacher.countDocuments({ status: 'pending' });
    const warningTeachers = await Teacher.countDocuments({ status: 'warning' });
    
    // 计算总课时和已核对课时
    const teachers = await Teacher.find();
    const totalHours = teachers.reduce((sum, t) => sum + t.totalHours, 0);
    const verifiedHours = teachers.reduce((sum, t) => sum + t.verifiedHours, 0);
    
    // 按部门统计
    const departmentStats = await Teacher.aggregate([
      {
        $group: {
          _id: '$department',
          count: { $sum: 1 },
          totalHours: { $sum: '$totalHours' },
          verifiedHours: { $sum: '$verifiedHours' }
        }
      }
    ]);
    
    res.json({
      success: true,
      data: {
        totalTeachers,
        verifiedTeachers,
        pendingTeachers,
        warningTeachers,
        totalHours,
        verifiedHours,
        unverifiedHours: totalHours - verifiedHours,
        departmentStats
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;