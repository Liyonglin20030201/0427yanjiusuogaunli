const mongoose = require('mongoose');

const maintenanceRecordSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true
  },
  type: {
    type: String,
    enum: ['日常维护', '故障维修', '定期检查'],
    required: true
  },
  description: {
    type: String,
    required: true
  },
  operator: {
    type: String
  },
  cost: {
    type: Number,
    default: 0
  },
  result: {
    type: String,
    enum: ['正常', '需继续观察', '待维修'],
    default: '正常'
  }
});

const borrowingRecordSchema = new mongoose.Schema({
  borrower: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Personnel',
    required: true
  },
  borrowDate: {
    type: Date,
    default: Date.now
  },
  expectedReturnDate: {
    type: Date,
    required: true
  },
  actualReturnDate: {
    type: Date
  },
  purpose: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['借用中', '已归还', '逾期'],
    default: '借用中'
  },
  conditionBefore: {
    type: String
  },
  conditionAfter: {
    type: String
  },
  remarks: {
    type: String
  }
});

const scrapApplicationSchema = new mongoose.Schema({
  applicant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Personnel',
    required: true
  },
  applicationDate: {
    type: Date,
    default: Date.now
  },
  reason: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['待审批', '已通过', '已驳回'],
    default: '待审批'
  },
  approver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Personnel'
  },
  approvalDate: {
    type: Date
  },
  approvalComment: {
    type: String
  }
});

const equipmentSchema = new mongoose.Schema({
  equipmentId: {
    type: String,
    unique: true,
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['科研设备', '办公设备', '实验室设备', '测量仪器', '其他'],
    required: true
  },
  model: {
    type: String
  },
  serialNumber: {
    type: String
  },
  brand: {
    type: String
  },
  purchaseDate: {
    type: Date,
    required: true
  },
  purchasePrice: {
    type: Number,
    required: true,
    min: 0
  },
  supplier: {
    type: String
  },
  location: {
    type: String,
    required: true
  },
  department: {
    type: String,
    enum: ['研发一部', '研发二部', '研发三部', '行政部', '财务部', '人力资源部', '市场部', '技术支持部'],
    required: true
  },
  manager: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Personnel'
  },
  status: {
    type: String,
    enum: ['可用', '借用中', '维护中', '维修中', '待报废', '已报废'],
    default: '可用'
  },
  specifications: {
    type: String
  },
  description: {
    type: String
  },
  warrantyPeriod: {
    type: Date
  },
  lastMaintenanceDate: {
    type: Date
  },
  nextMaintenanceDate: {
    type: Date
  },
  maintenanceRecords: [maintenanceRecordSchema],
  borrowingRecords: [borrowingRecordSchema],
  scrapApplication: scrapApplicationSchema,
  scrapReason: {
    type: String
  },
  scrapDate: {
    type: Date
  },
  scrapApprover: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Personnel'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Equipment', equipmentSchema);