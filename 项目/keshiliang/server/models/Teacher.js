const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  lastTermHours: {
    type: Number,
    default: 0
  },
  thisTermHours: {
    type: Number,
    default: 0
  },
  checked: {
    type: Boolean,
    default: false
  }
});

const teacherSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  department: {
    type: String,
    required: true
  },
  title: {
    type: String,
    default: ''
  },
  totalHours: {
    type: Number,
    default: 0
  },
  verifiedHours: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['pending', 'verified', 'warning'],
    default: 'pending'
  },
  courses: [courseSchema],
  warning: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// 计算总课时和已核对课时
teacherSchema.methods.calculateHours = function() {
  this.totalHours = this.courses.reduce((sum, course) => sum + course.thisTermHours, 0);
  this.verifiedHours = this.courses.reduce((sum, course) => 
    course.checked ? sum + course.thisTermHours : sum, 0
  );
  
  // 更新状态
  if (this.courses.length === 0) {
    this.status = 'pending';
  } else if (this.courses.every(c => c.checked)) {
    this.status = 'verified';
  } else if (this.warning) {
    this.status = 'warning';
  } else {
    this.status = 'pending';
  }
};

module.exports = mongoose.model('Teacher', teacherSchema);