import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Row,
  Col,
  Statistic,
  Table,
  Tag,
  Button,
  Select,
  message,
  Spin,
  Descriptions,
  Tabs,
  Empty,
  Space,
  Divider,
  DatePicker,
} from 'antd';
import {
  UserOutlined,
  TrophyOutlined,
  ProjectOutlined,
  ArrowLeftOutlined,
  DownloadOutlined,
} from '@ant-design/icons';
import { useSelector, useDispatch } from 'react-redux';
import { selectPersonnelList, fetchPersonnel } from '../../features/personnel/personnelSlice';
import { achievementApi } from '../../services/api';
import dayjs from 'dayjs';
import * as XLSX from 'xlsx';

const { TabPane } = Tabs;
const { Option } = Select;

const PersonnelProfilePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const personnelList = useSelector(selectPersonnelList);

  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [filterYear, setFilterYear] = useState(null);
  const [filterType, setFilterType] = useState(null);
  const [availableYears, setAvailableYears] = useState([]);

  const personnel = personnelList.find(p => p._id === id);

  useEffect(() => {
    if (id) {
      loadProfileData();
    }
  }, [id, filterYear, filterType]);

  const loadProfileData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterYear) params.year = filterYear;
      if (filterType) params.type = filterType;

      const response = await achievementApi.getPersonnelStats(id, params);
      setProfileData(response.data);

      if (response.data.years) {
        setAvailableYears(response.data.years);
      }
    } catch (error) {
      message.error('加载人员画像数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleExportExcel = () => {
    if (!profileData?.achievements) {
      message.warning('没有可导出的数据');
      return;
    }

    const achievements = profileData.achievements.map((a, index) => ({
      '序号': index + 1,
      '成果类型': a.type,
      '成果名称': a.title,
      '作者/发明人': a.authors?.map(au => au?.name || au).join(', ') || '',
      '提交日期': a.submitDate ? dayjs(a.submitDate).format('YYYY-MM-DD') : '',
      '状态': a.status,
      '关联项目': a.projects?.map(p => p?.name || p).join(', ') || '',
    }));

    const projects = profileData.relatedProjects?.map((p, index) => ({
      '序号': index + 1,
      '项目编号': p.projectId,
      '项目名称': p.name,
      '项目类型': p.type,
      '状态': p.status,
      '负责人': p.leader?.name || '',
      '总预算': p.totalBudget ? `¥${p.totalBudget}万` : '',
    }));

    const wb = XLSX.utils.book_new();
    
    const ws1 = XLSX.utils.json_to_sheet(achievements);
    XLSX.utils.book_append_sheet(wb, ws1, '成果列表');

    if (projects && projects.length > 0) {
      const ws2 = XLSX.utils.json_to_sheet(projects);
      XLSX.utils.book_append_sheet(wb, ws2, '参与项目');
    }

    const summaryData = [
      ['个人科研履历统计'],
      ['', '统计项', '数量'],
      ['', '总成果数', profileData.stats?.total || 0],
      ['', '论文数量', profileData.stats?.papers || 0],
      ['', '专利数量', profileData.stats?.patents || 0],
      ['', '奖项数量', profileData.stats?.awards || 0],
      ['', '参与项目数', profileData.relatedProjects?.length || 0],
      [''],
      ['统计时间', dayjs().format('YYYY-MM-DD HH:mm:ss')],
    ];
    const ws3 = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, ws3, '统计概览');

    const fileName = `${personnel?.name || '科研人员'}_科研履历_${dayjs().format('YYYYMMDD')}.xlsx`;
    XLSX.writeFile(wb, fileName);
    message.success('导出成功');
  };

  const achievementColumns = [
    {
      title: '成果类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (type) => {
        const colorMap = {
          '论文': 'blue',
          '专利': 'purple',
          '奖项': 'gold',
        };
        return <Tag color={colorMap[type] || 'default'}>{type}</Tag>;
      },
    },
    {
      title: '成果名称',
      dataIndex: 'title',
      key: 'title',
      width: 250,
      ellipsis: true,
    },
    {
      title: '作者/发明人',
      key: 'authors',
      width: 150,
      render: (_, record) => {
        if (!record.authors || record.authors.length === 0) return '-';
        const names = record.authors.slice(0, 2).map(a => a?.name || a).join(', ');
        return record.authors.length > 2 ? `${names} 等${record.authors.length - 2}人` : names;
      },
    },
    {
      title: '提交日期',
      dataIndex: 'submitDate',
      key: 'submitDate',
      width: 120,
      render: (date) => date ? dayjs(date).format('YYYY-MM-DD') : '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => {
        const colorMap = {
          '待审核': 'warning',
          '审核通过': 'success',
          '审核不通过': 'error',
        };
        return <Tag color={colorMap[status] || 'default'}>{status}</Tag>;
      },
    },
    {
      title: '关联项目',
      key: 'projects',
      width: 180,
      render: (_, record) => {
        if (!record.projects || record.projects.length === 0) return '-';
        const names = record.projects.slice(0, 2).map(p => p?.name || p).join(', ');
        return record.projects.length > 2 ? (
          <span>{names} <Tag size="small">+{record.projects.length - 2}</Tag></span>
        ) : names;
      },
    },
  ];

  const projectColumns = [
    {
      title: '项目编号',
      dataIndex: 'projectId',
      key: 'projectId',
      width: 120,
    },
    {
      title: '项目名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
    },
    {
      title: '项目类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (type) => <Tag>{type}</Tag>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => {
        const colorMap = {
          '申请中': 'warning',
          '立项': 'processing',
          '进行中': 'processing',
          '结题': 'success',
          '终止': 'default',
        };
        return <Tag color={colorMap[status] || 'default'}>{status}</Tag>;
      },
    },
    {
      title: '负责人',
      dataIndex: 'leader',
      key: 'leader',
      width: 100,
      render: (leader) => leader?.name || '-',
    },
    {
      title: '总预算',
      dataIndex: 'totalBudget',
      key: 'totalBudget',
      width: 120,
      render: (budget) => budget ? `¥${budget.toLocaleString()} 万` : '-',
    },
  ];

  return (
    <div>
      <div className="page-header">
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/personnel')}
          style={{ marginBottom: 16 }}
        >
          返回人员列表
        </Button>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="page-title" style={{ margin: 0 }}>
            <UserOutlined style={{ marginRight: 8 }} />
            {personnel?.name || '人员'} - 科研画像
          </h2>
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            onClick={handleExportExcel}
          >
            导出科研履历
          </Button>
        </div>
      </div>

      <Spin spinning={loading}>
        <Card style={{ marginBottom: 16 }}>
          <Descriptions title="基本信息" bordered column={4}>
            <Descriptions.Item label="姓名">{personnel?.name}</Descriptions.Item>
            <Descriptions.Item label="性别">{personnel?.gender || '-'}</Descriptions.Item>
            <Descriptions.Item label="职称">{personnel?.title || '-'}</Descriptions.Item>
            <Descriptions.Item label="部门">{personnel?.department || '-'}</Descriptions.Item>
            <Descriptions.Item label="邮箱">{personnel?.email || '-'}</Descriptions.Item>
            <Descriptions.Item label="电话">{personnel?.phone || '-'}</Descriptions.Item>
            <Descriptions.Item label="入职日期">
              {personnel?.hireDate ? dayjs(personnel.hireDate).format('YYYY-MM-DD') : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={personnel?.status === '在职' ? 'success' : 'default'}>
                {personnel?.status || '-'}
              </Tag>
            </Descriptions.Item>
          </Descriptions>
        </Card>

        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col xs={12} sm={6}>
            <Card>
              <Statistic
                title="总成果数"
                value={profileData?.stats?.total || 0}
                prefix={<TrophyOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card>
              <Statistic
                title="论文数量"
                value={profileData?.stats?.papers || 0}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card>
              <Statistic
                title="专利数量"
                value={profileData?.stats?.patents || 0}
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card>
              <Statistic
                title="奖项数量"
                value={profileData?.stats?.awards || 0}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>
        </Row>

        <Card>
          <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
            <Space>
              <Select
                placeholder="选择年份"
                allowClear
                style={{ width: 150 }}
                value={filterYear}
                onChange={(value) => setFilterYear(value)}
              >
                {availableYears.map(year => (
                  <Option key={year} value={year}>{year}年</Option>
                ))}
              </Select>
              <Select
                placeholder="成果类型"
                allowClear
                style={{ width: 150 }}
                value={filterType}
                onChange={(value) => setFilterType(value)}
              >
                <Option value="论文">论文</Option>
                <Option value="专利">专利</Option>
                <Option value="奖项">奖项</Option>
              </Select>
              <Button onClick={() => { setFilterYear(null); setFilterType(null); }}>
                重置
              </Button>
            </Space>
          </div>

          <Tabs defaultActiveKey="achievements">
            <TabPane
              tab={
                <span>
                  <TrophyOutlined /> 成果列表
                </span>
              }
              key="achievements"
            >
              <Table
                columns={achievementColumns}
                dataSource={profileData?.achievements || []}
                rowKey="_id"
                pagination={false}
                scroll={{ x: 1000 }}
                locale={{
                  emptyText: <Empty description="暂无成果数据" />
                }}
              />
            </TabPane>

            <TabPane
              tab={
                <span>
                  <ProjectOutlined /> 参与项目
                </span>
              }
              key="projects"
            >
              <Table
                columns={projectColumns}
                dataSource={profileData?.relatedProjects || []}
                rowKey="_id"
                pagination={false}
                scroll={{ x: 800 }}
                locale={{
                  emptyText: <Empty description="暂无参与项目" />
                }}
              />
            </TabPane>
          </Tabs>
        </Card>
      </Spin>
    </div>
  );
};

export default PersonnelProfilePage;
