const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  teacherId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Teacher',
    required: true
  },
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
  semester: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Course', courseSchema);