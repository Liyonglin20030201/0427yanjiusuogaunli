const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Achievement = require('../models/Achievement');
const Personnel = require('../models/Personnel');
const { auth, authorize } = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', type, status, author } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { achievementId: { $regex: search, $options: 'i' } },
        { authorNames: { $regex: search, $options: 'i' } }
      ];
    }

    if (type) filter.type = type;
    if (status) filter.status = status;
    if (author) filter.authors = author;

    const total = await Achievement.countDocuments(filter);
    const achievements = await Achievement.find(filter)
      .populate('authors', 'name title department')
      .populate('reviewer', 'name title')
      .populate('projects', 'name projectId')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({
      achievements,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('获取成果列表错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const achievement = await Achievement.findById(req.params.id)
      .populate('authors', 'name title department email phone')
      .populate('reviewer', 'name title department')
      .populate('projects', 'name projectId status');

    if (!achievement) {
      return res.status(404).json({ message: '成果不存在' });
    }

    res.json(achievement);
  } catch (error) {
    console.error('获取成果详情错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.post('/', auth, [
  body('achievementId').notEmpty().withMessage('成果编号不能为空'),
  body('type').isIn(['论文', '专利', '奖项']).withMessage('成果类型无效'),
  body('title').notEmpty().withMessage('标题不能为空'),
  body('authorNames').notEmpty().withMessage('作者不能为空')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const existingAchievement = await Achievement.findOne({ achievementId: req.body.achievementId });
    if (existingAchievement) {
      return res.status(400).json({ message: '成果编号已存在' });
    }

    const achievement = new Achievement({
      ...req.body,
      status: '待审核'
    });
    await achievement.save();

    const populatedAchievement = await Achievement.findById(achievement._id)
      .populate('authors', 'name title department')
      .populate('projects', 'name projectId');

    res.status(201).json({
      message: '成果提交成功',
      achievement: populatedAchievement
    });
  } catch (error) {
    console.error('提交成果错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.put('/:id', auth, [
  body('title').notEmpty().withMessage('标题不能为空'),
  body('type').isIn(['论文', '专利', '奖项']).withMessage('成果类型无效'),
  body('authorNames').notEmpty().withMessage('作者不能为空')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const achievement = await Achievement.findById(req.params.id);
    if (!achievement) {
      return res.status(404).json({ message: '成果不存在' });
    }

    if (req.body.achievementId && req.body.achievementId !== achievement.achievementId) {
      const existingAchievement = await Achievement.findOne({ achievementId: req.body.achievementId });
      if (existingAchievement) {
        return res.status(400).json({ message: '成果编号已存在' });
      }
    }

    Object.assign(achievement, req.body);
    await achievement.save();

    const populatedAchievement = await Achievement.findById(achievement._id)
      .populate('authors', 'name title department')
      .populate('projects', 'name projectId');

    res.json({
      message: '成果更新成功',
      achievement: populatedAchievement
    });
  } catch (error) {
    console.error('更新成果错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.put('/:id/review', auth, authorize('admin', 'manager'), [
  body('status').isIn(['审核通过', '审核驳回']).withMessage('审核状态无效')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const achievement = await Achievement.findById(req.params.id);
    if (!achievement) {
      return res.status(404).json({ message: '成果不存在' });
    }

    if (achievement.status !== '待审核') {
      return res.status(400).json({ message: '该成果已审核，无法重复审核' });
    }

    achievement.status = req.body.status;
    achievement.reviewDate = new Date();
    achievement.reviewComment = req.body.reviewComment || '';

    if (req.user.personnel) {
      achievement.reviewer = req.user.personnel;
    }

    await achievement.save();

    res.json({
      message: `成果${req.body.status === '审核通过' ? '通过' : '驳回'}成功`,
      achievement
    });
  } catch (error) {
    console.error('审核成果错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const achievement = await Achievement.findByIdAndDelete(req.params.id);
    if (!achievement) {
      return res.status(404).json({ message: '成果不存在' });
    }

    res.json({ message: '成果删除成功' });
  } catch (error) {
    console.error('删除成果错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.get('/stats/summary', auth, async (req, res) => {
  try {
    const total = await Achievement.countDocuments();
    const byType = await Achievement.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);
    const byStatus = await Achievement.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    res.json({
      total,
      byType,
      byStatus
    });
  } catch (error) {
    console.error('获取成果统计错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.get('/stats/personnel/:personnelId', auth, async (req, res) => {
  try {
    const { personnelId } = req.params;
    const { year, type } = req.query;

    let filter = {
      authors: personnelId,
      status: '审核通过'
    };

    if (type) {
      filter.type = type;
    }

    const achievements = await Achievement.find(filter)
      .populate('authors', 'name title')
      .populate('projects', 'name projectId')
      .sort({ submitDate: -1 });

    let filteredAchievements = achievements;
    if (year) {
      filteredAchievements = achievements.filter(a => {
        const submitYear = new Date(a.submitDate).getFullYear();
        return submitYear === parseInt(year);
      });
    }

    const stats = {
      total: filteredAchievements.length,
      papers: filteredAchievements.filter(a => a.type === '论文').length,
      patents: filteredAchievements.filter(a => a.type === '专利').length,
      awards: filteredAchievements.filter(a => a.type === '奖项').length,
      byYear: {}
    };

    const years = [...new Set(filteredAchievements.map(a => 
      new Date(a.submitDate).getFullYear()
    ))].sort((a, b) => b - a);

    years.forEach(year => {
      stats.byYear[year] = filteredAchievements.filter(a => 
        new Date(a.submitDate).getFullYear() === year
      ).length;
    });

    const Project = require('../models/Project');
    const relatedProjects = await Project.find({
      $or: [
        { leader: personnelId },
        { members: personnelId }
      ],
      status: { $ne: '终止' }
    }).populate('leader', 'name');

    res.json({
      stats,
      achievements: filteredAchievements,
      relatedProjects,
      years
    });
  } catch (error) {
    console.error('获取人员成果统计错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;