const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Equipment = require('../models/Equipment');
const Personnel = require('../models/Personnel');
const { auth, authorize } = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', type, status, department } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { equipmentId: { $regex: search, $options: 'i' } },
        { model: { $regex: search, $options: 'i' } },
        { serialNumber: { $regex: search, $options: 'i' } }
      ];
    }

    if (type) filter.type = type;
    if (status) filter.status = status;
    if (department) filter.department = department;

    const total = await Equipment.countDocuments(filter);
    const equipment = await Equipment.find(filter)
      .populate('manager', 'name title department')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({
      equipment,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('获取设备列表错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const equipment = await Equipment.findById(req.params.id)
      .populate('manager', 'name title department email phone')
      .populate('scrapApprover', 'name title');

    if (!equipment) {
      return res.status(404).json({ message: '设备不存在' });
    }

    res.json(equipment);
  } catch (error) {
    console.error('获取设备详情错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.post('/', auth, authorize('admin', 'manager'), [
  body('equipmentId').notEmpty().withMessage('设备编号不能为空'),
  body('name').notEmpty().withMessage('设备名称不能为空'),
  body('type').isIn(['科研设备', '办公设备', '实验室设备', '测量仪器', '其他']).withMessage('设备类型无效'),
  body('purchaseDate').notEmpty().withMessage('购买日期不能为空'),
  body('purchasePrice').isNumeric().withMessage('购买价格必须是数字'),
  body('location').notEmpty().withMessage('存放地点不能为空'),
  body('department').notEmpty().withMessage('所属部门不能为空')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const existingEquipment = await Equipment.findOne({ equipmentId: req.body.equipmentId });
    if (existingEquipment) {
      return res.status(400).json({ message: '设备编号已存在' });
    }

    const equipment = new Equipment(req.body);
    await equipment.save();

    const populatedEquipment = await Equipment.findById(equipment._id)
      .populate('manager', 'name title department');

    res.status(201).json({
      message: '设备登记成功',
      equipment: populatedEquipment
    });
  } catch (error) {
    console.error('登记设备错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.put('/:id', auth, authorize('admin', 'manager'), [
  body('name').notEmpty().withMessage('设备名称不能为空'),
  body('type').isIn(['科研设备', '办公设备', '实验室设备', '测量仪器', '其他']).withMessage('设备类型无效'),
  body('location').notEmpty().withMessage('存放地点不能为空'),
  body('department').notEmpty().withMessage('所属部门不能为空')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const equipment = await Equipment.findById(req.params.id);
    if (!equipment) {
      return res.status(404).json({ message: '设备不存在' });
    }

    if (req.body.equipmentId && req.body.equipmentId !== equipment.equipmentId) {
      const existingEquipment = await Equipment.findOne({ equipmentId: req.body.equipmentId });
      if (existingEquipment) {
        return res.status(400).json({ message: '设备编号已存在' });
      }
    }

    Object.assign(equipment, req.body);
    await equipment.save();

    const populatedEquipment = await Equipment.findById(equipment._id)
      .populate('manager', 'name title department');

    res.json({
      message: '设备信息更新成功',
      equipment: populatedEquipment
    });
  } catch (error) {
    console.error('更新设备错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.post('/:id/borrow', auth, [
  body('borrower').notEmpty().withMessage('借用人不能为空'),
  body('expectedReturnDate').notEmpty().withMessage('预计归还日期不能为空'),
  body('purpose').notEmpty().withMessage('借用用途不能为空')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const equipment = await Equipment.findById(req.params.id);
    if (!equipment) {
      return res.status(404).json({ message: '设备不存在' });
    }

    if (equipment.status !== '可用') {
      return res.status(400).json({ message: '设备当前不可借用' });
    }

    const borrowingRecord = {
      borrower: req.body.borrower,
      expectedReturnDate: req.body.expectedReturnDate,
      purpose: req.body.purpose,
      conditionBefore: req.body.conditionBefore || '',
      status: '借用中'
    };

    equipment.borrowingRecords.push(borrowingRecord);
    equipment.status = '借用中';
    await equipment.save();

    res.json({
      message: '设备借用成功',
      equipment
    });
  } catch (error) {
    console.error('借用设备错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.post('/:id/return', auth, async (req, res) => {
  try {
    const equipment = await Equipment.findById(req.params.id);
    if (!equipment) {
      return res.status(404).json({ message: '设备不存在' });
    }

    const currentBorrowing = equipment.borrowingRecords.find(r => r.status === '借用中');
    if (!currentBorrowing) {
      return res.status(400).json({ message: '该设备没有正在借用的记录' });
    }

    currentBorrowing.status = '已归还';
    currentBorrowing.actualReturnDate = new Date();
    currentBorrowing.conditionAfter = req.body.conditionAfter || '';
    currentBorrowing.remarks = req.body.remarks || '';

    equipment.status = '可用';
    await equipment.save();

    res.json({
      message: '设备归还成功',
      equipment
    });
  } catch (error) {
    console.error('归还设备错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.post('/:id/maintenance', auth, authorize('admin', 'manager'), [
  body('date').notEmpty().withMessage('维护日期不能为空'),
  body('type').isIn(['日常维护', '故障维修', '定期检查']).withMessage('维护类型无效'),
  body('description').notEmpty().withMessage('维护描述不能为空')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const equipment = await Equipment.findById(req.params.id);
    if (!equipment) {
      return res.status(404).json({ message: '设备不存在' });
    }

    const maintenanceRecord = {
      date: req.body.date,
      type: req.body.type,
      description: req.body.description,
      operator: req.body.operator || '',
      cost: req.body.cost || 0,
      result: req.body.result || '正常'
    };

    equipment.maintenanceRecords.push(maintenanceRecord);
    equipment.lastMaintenanceDate = new Date();

    if (req.body.type === '故障维修' || req.body.type === '定期检查') {
      equipment.status = '维护中';
    }

    await equipment.save();

    res.json({
      message: '维护记录添加成功',
      equipment
    });
  } catch (error) {
    console.error('添加维护记录错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.post('/:id/apply-scrap', auth, [
  body('reason').notEmpty().withMessage('报废申请理由不能为空')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const equipment = await Equipment.findById(req.params.id);
    if (!equipment) {
      return res.status(404).json({ message: '设备不存在' });
    }

    if (['已报废', '借用中'].includes(equipment.status)) {
      return res.status(400).json({ message: '该设备当前状态无法申请报废' });
    }

    if (equipment.scrapApplication && equipment.scrapApplication.status === '待审批') {
      return res.status(400).json({ message: '该设备已有待审批的报废申请' });
    }

    equipment.scrapApplication = {
      applicant: req.user.personnel,
      reason: req.body.reason,
      status: '待审批',
      applicationDate: new Date()
    };
    equipment.status = '待报废';

    await equipment.save();

    const populatedEquipment = await Equipment.findById(equipment._id)
      .populate('scrapApplication.applicant', 'name title department');

    res.json({
      message: '报废申请提交成功',
      equipment: populatedEquipment
    });
  } catch (error) {
    console.error('申请报废错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.put('/:id/approve-scrap', auth, authorize('admin', 'manager'), [
  body('status').isIn(['已通过', '已驳回']).withMessage('审批状态无效'),
  body('approvalComment').optional()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const equipment = await Equipment.findById(req.params.id);
    if (!equipment) {
      return res.status(404).json({ message: '设备不存在' });
    }

    if (!equipment.scrapApplication || equipment.scrapApplication.status !== '待审批') {
      return res.status(400).json({ message: '该设备没有待审批的报废申请' });
    }

    equipment.scrapApplication.status = req.body.status;
    equipment.scrapApplication.approver = req.user.personnel;
    equipment.scrapApplication.approvalDate = new Date();
    equipment.scrapApplication.approvalComment = req.body.approvalComment || '';

    if (req.body.status === '已通过') {
      equipment.status = '已报废';
      equipment.scrapReason = equipment.scrapApplication.reason;
      equipment.scrapDate = new Date();
      equipment.scrapApprover = req.user.personnel;
    } else {
      equipment.status = '可用';
    }

    await equipment.save();

    const populatedEquipment = await Equipment.findById(equipment._id)
      .populate('scrapApplication.applicant', 'name title department')
      .populate('scrapApplication.approver', 'name title department');

    res.json({
      message: req.body.status === '已通过' ? '报废申请已通过，设备已报废' : '报废申请已驳回',
      equipment: populatedEquipment
    });
  } catch (error) {
    console.error('审批报废申请错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.get('/scrap-applications/pending', auth, authorize('admin', 'manager'), async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const filter = {
      'scrapApplication.status': '待审批'
    };

    const total = await Equipment.countDocuments(filter);
    const equipment = await Equipment.find(filter)
      .populate('manager', 'name title department')
      .populate('scrapApplication.applicant', 'name title department')
      .sort({ 'scrapApplication.applicationDate': -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({
      equipment,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('获取待审批报废申请错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.post('/:id/scrap', auth, authorize('admin'), [
  body('scrapReason').notEmpty().withMessage('报废原因不能为空')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const equipment = await Equipment.findById(req.params.id);
    if (!equipment) {
      return res.status(404).json({ message: '设备不存在' });
    }

    if (['已报废', '借用中'].includes(equipment.status)) {
      return res.status(400).json({ message: '该设备当前状态无法报废' });
    }

    equipment.status = '已报废';
    equipment.scrapReason = req.body.scrapReason;
    equipment.scrapDate = new Date();

    if (req.user.personnel) {
      equipment.scrapApprover = req.user.personnel;
    }

    await equipment.save();

    res.json({
      message: '设备报废成功',
      equipment
    });
  } catch (error) {
    console.error('报废设备错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const equipment = await Equipment.findByIdAndDelete(req.params.id);
    if (!equipment) {
      return res.status(404).json({ message: '设备不存在' });
    }

    res.json({ message: '设备删除成功' });
  } catch (error) {
    console.error('删除设备错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

router.get('/stats/summary', auth, async (req, res) => {
  try {
    const total = await Equipment.countDocuments();
    const byType = await Equipment.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 }, totalValue: { $sum: '$purchasePrice' } } }
    ]);
    const byStatus = await Equipment.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const byDepartment = await Equipment.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 }, totalValue: { $sum: '$purchasePrice' } } }
    ]);
    const totalValue = await Equipment.aggregate([
      { $group: { _id: null, total: { $sum: '$purchasePrice' } } }
    ]);

    res.json({
      total,
      byType,
      byStatus,
      byDepartment,
      totalValue: totalValue[0]?.total || 0
    });
  } catch (error) {
    console.error('获取设备统计错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;