const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Personnel = require('./models/Personnel');
const Project = require('./models/Project');
const Achievement = require('./models/Achievement');
const Equipment = require('./models/Equipment');
const Notice = require('./models/Notice');

const initData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('开始初始化数据...');

    await User.deleteMany({});
    await Personnel.deleteMany({});
    await Project.deleteMany({});
    await Achievement.deleteMany({});
    await Equipment.deleteMany({});
    await Notice.deleteMany({});

    console.log('创建人员数据...');
    const personnelData = [
      {
        name: '张伟',
        gender: '男',
        employeeId: 'EMP001',
        type: '研究人员',
        title: '研究员',
        department: '研发一部',
        email: 'zhangwei@institute.com',
        phone: '13800138001',
        address: '北京市海淀区中关村大街1号',
        status: '在职'
      },
      {
        name: '李芳',
        gender: '女',
        employeeId: 'EMP002',
        type: '研究人员',
        title: '副研究员',
        department: '研发一部',
        email: 'lifang@institute.com',
        phone: '13800138002',
        status: '在职'
      },
      {
        name: '王明',
        gender: '男',
        employeeId: 'EMP003',
        type: '研究人员',
        title: '助理研究员',
        department: '研发二部',
        email: 'wangming@institute.com',
        phone: '13800138003',
        status: '在职'
      },
      {
        name: '陈静',
        gender: '女',
        employeeId: 'EMP004',
        type: '行政人员',
        title: '行政主管',
        department: '行政部',
        email: 'chenjing@institute.com',
        phone: '13800138004',
        status: '在职'
      },
      {
        name: '刘强',
        gender: '男',
        employeeId: 'EMP005',
        type: '研究人员',
        title: '研究员',
        department: '研发二部',
        email: 'liuqiang@institute.com',
        phone: '13800138005',
        status: '在职'
      }
    ];

    const personnel = await Personnel.create(personnelData);
    console.log('人员数据创建完成');

    console.log('创建用户账户...');
    const usersData = [
      {
        username: 'admin',
        password: 'admin123',
        role: 'admin',
        personnel: personnel[0]._id
      },
      {
        username: 'manager',
        password: 'manager123',
        role: 'manager',
        personnel: personnel[3]._id
      },
      {
        username: 'user',
        password: 'user123',
        role: 'user',
        personnel: personnel[1]._id
      }
    ];

    for (const userData of usersData) {
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      await User.create({
        ...userData,
        password: hashedPassword
      });
    }
    console.log('用户账户创建完成');

    console.log('创建项目数据...');
    const projectData = [
      {
        projectId: 'PRJ2024001',
        name: '人工智能在医疗影像诊断中的应用研究',
        type: '国家级',
        status: '进行中',
        leader: personnel[0]._id,
        members: [personnel[1]._id, personnel[2]._id],
        totalBudget: 100,
        usedBudget: 35,
        progress: '50%',
        description: '本项目旨在研究人工智能技术在医疗影像诊断中的应用，开发一套智能诊断系统。',
        objectives: '1. 开发高精度的影像识别算法；2. 建立医疗影像数据库；3. 实现辅助诊断功能。'
      },
      {
        projectId: 'PRJ2024002',
        name: '新能源材料研发与产业化应用',
        type: '省部级',
        status: '进行中',
        leader: personnel[4]._id,
        members: [personnel[2]._id],
        totalBudget: 50,
        usedBudget: 15,
        progress: '25%',
        description: '研究新型太阳能电池材料，提高光电转换效率。',
        objectives: '1. 开发新型光吸收材料；2. 优化电池结构设计；3. 实现中试生产。'
      },
      {
        projectId: 'PRJ2024003',
        name: '智能城市交通管理系统研究',
        type: '市级',
        status: '申请中',
        leader: personnel[0]._id,
        members: [],
        totalBudget: 30,
        usedBudget: 0,
        progress: '0%',
        description: '研究智能交通管理技术，优化城市交通流量。'
      }
    ];

    await Project.create(projectData);
    console.log('项目数据创建完成');

    console.log('创造成果数据...');
    const achievementData = [
      {
        achievementId: 'ACH2024001',
        type: '论文',
        title: '深度学习在医学图像分割中的应用进展',
        authorNames: '张伟, 李芳',
        authors: [personnel[0]._id, personnel[1]._id],
        status: '审核通过',
        paperDetails: {
          journal: 'IEEE Transactions on Medical Imaging',
          volume: '42',
          issue: '3',
          pages: '789-802',
          impactFactor: 10.6
        },
        description: '本文综述了深度学习技术在医学图像分割领域的最新研究进展。'
      },
      {
        achievementId: 'ACH2024002',
        type: '专利',
        title: '一种高效的图像识别方法及装置',
        authorNames: '张伟, 王明',
        authors: [personnel[0]._id, personnel[2]._id],
        status: '待审核',
        patentDetails: {
          patentNumber: 'CN202410123456.7',
          patentType: '发明专利',
          applicant: '某研究所'
        },
        description: '本发明涉及一种高效的图像识别方法，能够提高识别准确率。'
      },
      {
        achievementId: 'ACH2024003',
        type: '奖项',
        title: '国家科技进步二等奖',
        authorNames: '张伟, 李芳, 刘强',
        authors: [personnel[0]._id, personnel[1]._id, personnel[4]._id],
        status: '审核通过',
        awardDetails: {
          awardName: '国家科技进步奖',
          awardLevel: '国家级',
          awardAmount: 500000,
          awardingOrganization: '中华人民共和国国务院'
        },
        description: '因在人工智能医疗领域的突出贡献获得该奖项。'
      }
    ];

    await Achievement.create(achievementData);
    console.log('成果数据创建完成');

    console.log('创建设备数据...');
    const equipmentData = [
      {
        equipmentId: 'EQ2024001',
        name: '高性能计算服务器',
        type: '科研设备',
        model: 'HPC-2024',
        brand: '戴尔',
        purchaseDate: new Date('2023-01-15'),
        purchasePrice: 150000,
        supplier: '戴尔科技集团',
        location: '机房A区',
        department: '研发一部',
        manager: personnel[0]._id,
        status: '可用',
        specifications: 'CPU: Intel Xeon Gold 6248R, 内存: 256GB, 存储: 4TB SSD'
      },
      {
        equipmentId: 'EQ2024002',
        name: '电子显微镜',
        type: '实验室设备',
        model: 'SEM-7500',
        brand: '日立',
        purchaseDate: new Date('2022-06-20'),
        purchasePrice: 800000,
        supplier: '日立高新技术公司',
        location: '实验室B区',
        department: '研发二部',
        manager: personnel[4]._id,
        status: '可用',
        specifications: '分辨率: 1.0nm, 加速电压: 0.5-30kV'
      },
      {
        equipmentId: 'EQ2024003',
        name: '投影仪',
        type: '办公设备',
        model: 'CB-X50',
        brand: '爱普生',
        purchaseDate: new Date('2023-09-10'),
        purchasePrice: 8000,
        supplier: '爱普生中国',
        location: '会议室A',
        department: '行政部',
        manager: personnel[3]._id,
        status: '借用中',
        specifications: '亮度: 3600流明, 分辨率: 1024x768'
      }
    ];

    await Equipment.create(equipmentData);
    console.log('设备数据创建完成');

    console.log('创建公告数据...');
    const noticeData = [
      {
        noticeId: 'NOT2024001',
        title: '关于2024年度科研项目申报的通知',
        type: '通知',
        content: '各部门、各研究人员：\n\n2024年度国家级、省部级科研项目申报工作已开始，请有意申报的人员于2024年5月31日前提交申报材料。\n\n具体要求详见附件。\n\n特此通知。\n\n科研管理处\n2024年4月20日',
        author: personnel[3]._id,
        status: '已发布',
        priority: '重要',
        targetAudience: ['全体人员'],
        views: 56
      },
      {
        noticeId: 'NOT2024002',
        title: '学术讲座：人工智能的未来发展趋势',
        type: '学术活动',
        content: '讲座主题：人工智能的未来发展趋势\n\n主讲人：张三教授（清华大学计算机科学与技术系）\n\n时间：2024年5月10日 14:00-16:00\n\n地点：研究所学术报告厅\n\n欢迎全体研究人员积极参加！',
        author: personnel[0]._id,
        status: '已发布',
        priority: '普通',
        targetAudience: ['全体人员'],
        views: 32,
        academicActivityDetails: {
          speaker: '张三',
          speakerTitle: '教授',
          organization: '清华大学计算机科学与技术系',
          activityDate: new Date('2024-05-10'),
          activityTime: '14:00-16:00',
          location: '研究所学术报告厅',
          registrationRequired: false
        }
      },
      {
        noticeId: 'NOT2024003',
        title: '关于劳动节放假的通知',
        type: '公告',
        content: '全体员工：\n\n根据国家法定节假日安排，2024年劳动节放假安排如下：\n\n放假时间：5月1日至5月5日，共5天。\n\n请各部门安排好值班工作，确保各项工作正常进行。\n\n祝大家节日快乐！\n\n行政部\n2024年4月25日',
        author: personnel[3]._id,
        status: '已发布',
        priority: '紧急',
        targetAudience: ['全体人员'],
        views: 89
      }
    ];

    await Notice.create(noticeData);
    console.log('公告数据创建完成');

    console.log('\n========================================');
    console.log('数据初始化完成！');
    console.log('========================================');
    console.log('\n默认账户信息：');
    console.log('  管理员账号: admin / admin123');
    console.log('  管理员账号: manager / manager123');
    console.log('  普通用户: user / user123');
    console.log('\n请登录系统开始使用！');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('数据初始化失败:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

initData();