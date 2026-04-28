const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Notice = require('../models/Notice');
const Personnel = require('../models/Personnel');
const { auth, authorize } = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', type, status, priority } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { noticeId: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }

    if (type) filter.type = type;
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const total = await Notice.countDocuments(filter);
    const notices = await Notice.find(filter)
      .populate('author', 'name title department')
      .sort({ priority: -1, publishDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({
      notices,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('获取公告列表错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.get('/latest', auth, async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    const notices = await Notice.find({ status: '已发布' })
      .populate('author', 'name title department')
      .sort({ priority: -1, publishDate: -1 })
      .limit(parseInt(limit));

    res.json({ notices });
  } catch (error) {
    console.error('获取最新公告错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id)
      .populate('author', 'name title department email phone');

    if (!notice) {
      return res.status(404).json({ message: '公告不存在' });
    }

    notice.views += 1;
    await notice.save();

    res.json(notice);
  } catch (error) {
    console.error('获取公告详情错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.post('/', auth, authorize('admin', 'manager'), [
  body('noticeId').notEmpty().withMessage('公告编号不能为空'),
  body('title').notEmpty().withMessage('标题不能为空'),
  body('type').isIn(['通知', '公告', '学术活动', '会议通知', '其他']).withMessage('类型无效'),
  body('content').notEmpty().withMessage('内容不能为空')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const existingNotice = await Notice.findOne({ noticeId: req.body.noticeId });
    if (existingNotice) {
      return res.status(400).json({ message: '公告编号已存在' });
    }

    const notice = new Notice({
      ...req.body,
      author: req.user.personnel || null
    });

    await notice.save();

    const populatedNotice = await Notice.findById(notice._id)
      .populate('author', 'name title department');

    res.status(201).json({
      message: '公告创建成功',
      notice: populatedNotice
    });
  } catch (error) {
    console.error('创建公告错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.put('/:id', auth, authorize('admin', 'manager'), [
  body('title').notEmpty().withMessage('标题不能为空'),
  body('type').isIn(['通知', '公告', '学术活动', '会议通知', '其他']).withMessage('类型无效'),
  body('content').notEmpty().withMessage('内容不能为空')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const notice = await Notice.findById(req.params.id);
    if (!notice) {
      return res.status(404).json({ message: '公告不存在' });
    }

    if (req.body.noticeId && req.body.noticeId !== notice.noticeId) {
      const existingNotice = await Notice.findOne({ noticeId: req.body.noticeId });
      if (existingNotice) {
        return res.status(400).json({ message: '公告编号已存在' });
      }
    }

    Object.assign(notice, req.body);
    await notice.save();

    const populatedNotice = await Notice.findById(notice._id)
      .populate('author', 'name title department');

    res.json({
      message: '公告更新成功',
      notice: populatedNotice
    });
  } catch (error) {
    console.error('更新公告错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.put('/:id/publish', auth, authorize('admin', 'manager'), async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) {
      return res.status(404).json({ message: '公告不存在' });
    }

    if (notice.status === '已发布') {
      return res.status(400).json({ message: '该公告已发布' });
    }

    notice.status = '已发布';
    notice.publishDate = new Date();
    await notice.save();

    res.json({
      message: '公告发布成功',
      notice
    });
  } catch (error) {
    console.error('发布公告错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const notice = await Notice.findByIdAndDelete(req.params.id);
    if (!notice) {
      return res.status(404).json({ message: '公告不存在' });
    }

    res.json({ message: '公告删除成功' });
  } catch (error) {
    console.error('删除公告错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.get('/stats/summary', auth, async (req, res) => {
  try {
    const total = await Notice.countDocuments();
    const byType = await Notice.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);
    const byStatus = await Notice.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const byPriority = await Notice.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);
    const totalViews = await Notice.aggregate([
      { $group: { _id: null, total: { $sum: '$views' } } }
    ]);

    res.json({
      total,
      byType,
      byStatus,
      byPriority,
      totalViews: totalViews[0]?.total || 0
    });
  } catch (error) {
    console.error('获取公告统计错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;