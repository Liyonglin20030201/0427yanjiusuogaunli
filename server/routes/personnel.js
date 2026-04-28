const express = require('express');
const router = express.Router();
const { body, validationResult, query } = require('express-validator');
const Personnel = require('../models/Personnel');
const { auth, authorize } = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', department, type, status } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    if (department) filter.department = department;
    if (type) filter.type = type;
    if (status) filter.status = status;

    const total = await Personnel.countDocuments(filter);
    const personnel = await Personnel.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({
      personnel,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('获取人员列表错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const personnel = await Personnel.findById(req.params.id);
    if (!personnel) {
      return res.status(404).json({ message: '人员不存在' });
    }
    res.json(personnel);
  } catch (error) {
    console.error('获取人员详情错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.post('/', auth, authorize('admin', 'manager'), [
  body('name').notEmpty().withMessage('姓名不能为空'),
  body('gender').isIn(['男', '女']).withMessage('性别无效'),
  body('employeeId').notEmpty().withMessage('员工号不能为空'),
  body('type').isIn(['研究人员', '行政人员']).withMessage('人员类型无效'),
  body('title').notEmpty().withMessage('职称不能为空'),
  body('department').notEmpty().withMessage('部门不能为空'),
  body('email').isEmail().withMessage('邮箱格式不正确'),
  body('phone').notEmpty().withMessage('电话不能为空')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const existingPersonnel = await Personnel.findOne({ employeeId: req.body.employeeId });
    if (existingPersonnel) {
      return res.status(400).json({ message: '员工号已存在' });
    }

    const personnel = new Personnel(req.body);
    await personnel.save();

    res.status(201).json({
      message: '人员信息创建成功',
      personnel
    });
  } catch (error) {
    console.error('创建人员信息错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.put('/:id', auth, authorize('admin', 'manager'), [
  body('name').notEmpty().withMessage('姓名不能为空'),
  body('gender').isIn(['男', '女']).withMessage('性别无效'),
  body('type').isIn(['研究人员', '行政人员']).withMessage('人员类型无效'),
  body('title').notEmpty().withMessage('职称不能为空'),
  body('department').notEmpty().withMessage('部门不能为空'),
  body('email').isEmail().withMessage('邮箱格式不正确'),
  body('phone').notEmpty().withMessage('电话不能为空')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const personnel = await Personnel.findById(req.params.id);
    if (!personnel) {
      return res.status(404).json({ message: '人员不存在' });
    }

    if (req.body.employeeId && req.body.employeeId !== personnel.employeeId) {
      const existingPersonnel = await Personnel.findOne({ employeeId: req.body.employeeId });
      if (existingPersonnel) {
        return res.status(400).json({ message: '员工号已存在' });
      }
    }

    Object.assign(personnel, req.body);
    await personnel.save();

    res.json({
      message: '人员信息更新成功',
      personnel
    });
  } catch (error) {
    console.error('更新人员信息错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const personnel = await Personnel.findByIdAndDelete(req.params.id);
    if (!personnel) {
      return res.status(404).json({ message: '人员不存在' });
    }

    res.json({ message: '人员信息删除成功' });
  } catch (error) {
    console.error('删除人员信息错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.get('/stats/summary', auth, async (req, res) => {
  try {
    const total = await Personnel.countDocuments();
    const byType = await Personnel.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);
    const byDepartment = await Personnel.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 } } }
    ]);
    const byTitle = await Personnel.aggregate([
      { $group: { _id: '$title', count: { $sum: 1 } } }
    ]);
    const byStatus = await Personnel.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    res.json({
      total,
      byType,
      byDepartment,
      byTitle,
      byStatus
    });
  } catch (error) {
    console.error('获取人员统计错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;