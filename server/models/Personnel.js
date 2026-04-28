const mongoose = require('mongoose');

const personnelSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  gender: {
    type: String,
    enum: ['男', '女'],
    required: true
  },
  birthDate: {
    type: Date
  },
  employeeId: {
    type: String,
    unique: true,
    required: true
  },
  type: {
    type: String,
    enum: ['研究人员', '行政人员'],
    required: true
  },
  title: {
    type: String,
    enum: ['研究员', '副研究员', '助理研究员', '实习研究员', '高级工程师', '工程师', '助理工程师', '高级行政', '行政主管', '行政助理'],
    required: true
  },
  department: {
    type: String,
    enum: ['研发一部', '研发二部', '研发三部', '行政部', '财务部', '人力资源部', '市场部', '技术支持部'],
    required: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    required: true
  },
  address: {
    type: String,
    trim: true
  },
  joinDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['在职', '离职', '休假'],
    default: '在职'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Personnel', personnelSchema);