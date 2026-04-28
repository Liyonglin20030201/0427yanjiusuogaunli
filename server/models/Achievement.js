const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
  achievementId: {
    type: String,
    unique: true,
    required: true
  },
  type: {
    type: String,
    enum: ['论文', '专利', '奖项'],
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  authors: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Personnel'
  }],
  authorNames: {
    type: String,
    required: true
  },
  submitDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['待审核', '审核通过', '审核驳回'],
    default: '待审核'
  },
  reviewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Personnel'
  },
  reviewDate: {
    type: Date
  },
  reviewComment: {
    type: String
  },
  projects: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project'
  }],
  paperDetails: {
    journal: {
      type: String
    },
    volume: {
      type: String
    },
    issue: {
      type: String
    },
    pages: {
      type: String
    },
    publicationDate: {
      type: Date
    },
    doi: {
      type: String
    },
    impactFactor: {
      type: Number
    }
  },
  patentDetails: {
    patentNumber: {
      type: String
    },
    applicationDate: {
      type: Date
    },
    authorizationDate: {
      type: Date
    },
    patentType: {
      type: String,
      enum: ['发明专利', '实用新型', '外观设计']
    },
    applicant: {
      type: String
    }
  },
  awardDetails: {
    awardName: {
      type: String
    },
    awardLevel: {
      type: String,
      enum: ['国家级', '省部级', '市级', '行业级', '校级']
    },
    awardDate: {
      type: Date
    },
    awardAmount: {
      type: Number
    },
    awardingOrganization: {
      type: String
    }
  },
  description: {
    type: String,
    trim: true
  },
  keywords: [{
    type: String
  }],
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
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Achievement', achievementSchema);