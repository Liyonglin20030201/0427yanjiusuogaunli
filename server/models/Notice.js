const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema({
  noticeId: {
    type: String,
    unique: true,
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['通知', '公告', '学术活动', '会议通知', '经费预警', '其他'],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Personnel',
    required: true
  },
  publishDate: {
    type: Date,
    default: Date.now
  },
  expiryDate: {
    type: Date
  },
  priority: {
    type: String,
    enum: ['普通', '重要', '紧急'],
    default: '普通'
  },
  status: {
    type: String,
    enum: ['草稿', '已发布', '已过期'],
    default: '草稿'
  },
  targetAudience: {
    type: [String],
    enum: ['全体人员', '研发一部', '研发二部', '研发三部', '行政部', '财务部', '人力资源部', '市场部', '技术支持部'],
    default: ['全体人员']
  },
  views: {
    type: Number,
    default: 0
  },
  attachments: [{
    name: {
      type: String
    },
    url: {
      type: String
    },
    uploadDate: {
      type: Date,
      default: Date.now
    }
  }],
  academicActivityDetails: {
    speaker: {
      type: String
    },
    speakerTitle: {
      type: String
    },
    organization: {
      type: String
    },
    activityDate: {
      type: Date
    },
    activityTime: {
      type: String
    },
    location: {
      type: String
    },
    registrationRequired: {
      type: Boolean,
      default: false
    },
    registrationDeadline: {
      type: Date
    },
    maxParticipants: {
      type: Number
    }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Notice', noticeSchema);