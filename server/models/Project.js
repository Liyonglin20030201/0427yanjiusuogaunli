const mongoose = require('mongoose');

const DEFAULT_WARNING_THRESHOLD = 80;

const budgetAllocationSchema = new mongoose.Schema({
  category: {
    type: String,
    enum: ['设备费', '材料费', '差旅费', '会议费', '劳务费', '其他'],
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  usedAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  description: {
    type: String
  }
});

const budgetWarningSchema = new mongoose.Schema({
  warningType: {
    type: String,
    enum: ['即将超支', '已超支'],
    required: true
  },
  usageRate: {
    type: Number,
    required: true
  },
  threshold: {
    type: Number,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  acknowledged: {
    type: Boolean,
    default: false
  },
  acknowledgedAt: {
    type: Date
  }
});

const projectSchema = new mongoose.Schema({
  projectId: {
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
    enum: ['国家级', '省部级', '市级', '企业合作', '自主研发'],
    required: true
  },
  status: {
    type: String,
    enum: ['申请中', '立项', '进行中', '结题', '终止'],
    default: '申请中'
  },
  leader: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Personnel',
    required: true
  },
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Personnel'
  }],
  applicationDate: {
    type: Date
  },
  approvalDate: {
    type: Date
  },
  startDate: {
    type: Date
  },
  endDate: {
    type: Date
  },
  totalBudget: {
    type: Number,
    required: true,
    min: 0
  },
  budgetAllocations: [budgetAllocationSchema],
  usedBudget: {
    type: Number,
    default: 0
  },
  description: {
    type: String,
    trim: true
  },
  objectives: {
    type: String,
    trim: true
  },
  progress: {
    type: String,
    enum: ['0%', '25%', '50%', '75%', '100%'],
    default: '0%'
  },
  milestones: [{
    name: {
      type: String,
      required: true
    },
    deadline: {
      type: Date
    },
    completed: {
      type: Boolean,
      default: false
    },
    completedAt: {
      type: Date
    }
  }],
  budgetWarningThreshold: {
    type: Number,
    default: 80,
    min: 0,
    max: 100
  },
  budgetWarnings: [budgetWarningSchema]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

projectSchema.virtual('budgetUsageRate').get(function() {
  if (this.totalBudget > 0) {
    return Math.round((this.usedBudget / this.totalBudget) * 100);
  }
  return 0;
});

projectSchema.virtual('remainingBudget').get(function() {
  return Math.max(0, this.totalBudget - this.usedBudget);
});

projectSchema.statics.getDefaultWarningThreshold = function() {
  return DEFAULT_WARNING_THRESHOLD;
};

projectSchema.statics.getEffectiveThreshold = function(project) {
  return project?.budgetWarningThreshold ?? DEFAULT_WARNING_THRESHOLD;
};

module.exports = mongoose.model('Project', projectSchema);