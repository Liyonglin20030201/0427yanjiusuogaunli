const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Project = require('../models/Project');
const Personnel = require('../models/Personnel');
const { auth, authorize } = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', type, status, leader } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { projectId: { $regex: search, $options: 'i' } }
      ];
    }

    if (type) filter.type = type;
    if (status) filter.status = status;
    if (leader) filter.leader = leader;

    const total = await Project.countDocuments(filter);
    const projects = await Project.find(filter)
      .populate('leader', 'name title department')
      .populate('members', 'name title')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({
      projects,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('获取项目列表错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('leader', 'name title department email phone')
      .populate('members', 'name title email');

    if (!project) {
      return res.status(404).json({ message: '项目不存在' });
    }

    res.json(project);
  } catch (error) {
    console.error('获取项目详情错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.post('/', auth, authorize('admin', 'manager'), [
  body('projectId').notEmpty().withMessage('项目编号不能为空'),
  body('name').notEmpty().withMessage('项目名称不能为空'),
  body('type').isIn(['国家级', '省部级', '市级', '企业合作', '自主研发']).withMessage('项目类型无效'),
  body('leader').notEmpty().withMessage('项目负责人不能为空'),
  body('totalBudget').isNumeric().withMessage('总预算必须是数字')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const existingProject = await Project.findOne({ projectId: req.body.projectId });
    if (existingProject) {
      return res.status(400).json({ message: '项目编号已存在' });
    }

    const project = new Project(req.body);
    await project.save();

    const populatedProject = await Project.findById(project._id)
      .populate('leader', 'name title department')
      .populate('members', 'name title');

    res.status(201).json({
      message: '项目创建成功',
      project: populatedProject
    });
  } catch (error) {
    console.error('创建项目错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.put('/:id', auth, authorize('admin', 'manager'), [
  body('name').notEmpty().withMessage('项目名称不能为空'),
  body('type').isIn(['国家级', '省部级', '市级', '企业合作', '自主研发']).withMessage('项目类型无效'),
  body('leader').notEmpty().withMessage('项目负责人不能为空'),
  body('totalBudget').isNumeric().withMessage('总预算必须是数字')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: '项目不存在' });
    }

    if (req.body.projectId && req.body.projectId !== project.projectId) {
      const existingProject = await Project.findOne({ projectId: req.body.projectId });
      if (existingProject) {
        return res.status(400).json({ message: '项目编号已存在' });
      }
    }

    Object.assign(project, req.body);
    await project.save();

    const populatedProject = await Project.findById(project._id)
      .populate('leader', 'name title department')
      .populate('members', 'name title');

    res.json({
      message: '项目更新成功',
      project: populatedProject
    });
  } catch (error) {
    console.error('更新项目错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) {
      return res.status(404).json({ message: '项目不存在' });
    }

    res.json({ message: '项目删除成功' });
  } catch (error) {
    console.error('删除项目错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.get('/:id/budget-allocations', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: '项目不存在' });
    }

    res.json({
      budgetAllocations: project.budgetAllocations,
      totalBudget: project.totalBudget,
      totalUsed: project.usedBudget,
    });
  } catch (error) {
    console.error('获取预算分配错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.post('/:id/budget-allocations', auth, authorize('admin', 'manager'), [
  body('category').isIn(['设备费', '材料费', '差旅费', '会议费', '劳务费', '其他']).withMessage('预算类别无效'),
  body('amount').isNumeric().withMessage('预算金额必须是数字')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: '项目不存在' });
    }

    const existingAllocation = project.budgetAllocations.find(
      (a) => a.category === req.body.category
    );
    if (existingAllocation) {
      return res.status(400).json({ message: '该类别的预算已存在，请使用更新接口' });
    }

    const newAllocation = {
      category: req.body.category,
      amount: req.body.amount,
      usedAmount: req.body.usedAmount || 0,
      description: req.body.description || '',
    };

    project.budgetAllocations.push(newAllocation);
    await project.save();

    res.json({
      message: '预算分配创建成功',
      budgetAllocation: newAllocation,
    });
  } catch (error) {
    console.error('创建预算分配错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.put('/:id/budget-allocations/:allocationId', auth, authorize('admin', 'manager'), [
  body('category').optional().isIn(['设备费', '材料费', '差旅费', '会议费', '劳务费', '其他']).withMessage('预算类别无效'),
  body('amount').optional().isNumeric().withMessage('预算金额必须是数字'),
  body('usedAmount').optional().isNumeric().withMessage('已使用金额必须是数字')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: '项目不存在' });
    }

    const allocation = project.budgetAllocations.id(req.params.allocationId);
    if (!allocation) {
      return res.status(404).json({ message: '预算分配不存在' });
    }

    if (req.body.category && req.body.category !== allocation.category) {
      const existingAllocation = project.budgetAllocations.find(
        (a) => a._id.toString() !== req.params.allocationId && a.category === req.body.category
      );
      if (existingAllocation) {
        return res.status(400).json({ message: '该类别的预算已存在' });
      }
    }

    Object.assign(allocation, req.body);
    await project.save();

    res.json({
      message: '预算分配更新成功',
      budgetAllocation: allocation,
    });
  } catch (error) {
    console.error('更新预算分配错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.delete('/:id/budget-allocations/:allocationId', auth, authorize('admin', 'manager'), async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: '项目不存在' });
    }

    const allocation = project.budgetAllocations.id(req.params.allocationId);
    if (!allocation) {
      return res.status(404).json({ message: '预算分配不存在' });
    }

    allocation.remove();
    await project.save();

    res.json({ message: '预算分配删除成功' });
  } catch (error) {
    console.error('删除预算分配错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.get('/stats/summary', auth, async (req, res) => {
  try {
    const total = await Project.countDocuments();
    const byType = await Project.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 }, totalBudget: { $sum: '$totalBudget' } } }
    ]);
    const byStatus = await Project.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 }, totalBudget: { $sum: '$totalBudget' } } }
    ]);
    const totalBudget = await Project.aggregate([
      { $group: { _id: null, total: { $sum: '$totalBudget' }, used: { $sum: '$usedBudget' } } }
    ]);

    res.json({
      total,
      byType,
      byStatus,
      budgetSummary: totalBudget[0] || { total: 0, used: 0 }
    });
  } catch (error) {
    console.error('获取项目统计错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;