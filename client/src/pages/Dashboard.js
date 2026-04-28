import React, { useEffect } from 'react';
import { Row, Col, Card, Statistic, Table, Tag, Spin, message, Progress, Alert, Empty } from 'antd';
import {
  TeamOutlined,
  ProjectOutlined,
  TrophyOutlined,
  ToolOutlined,
  NotificationOutlined,
  DollarOutlined,
  WarningOutlined,
  FundOutlined,
} from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPersonnelStats, selectPersonnelStats, selectPersonnelLoading } from '../features/personnel/personnelSlice';
import { fetchProjectStats, selectProjectStats, selectProjectLoading, fetchBudgetOverview, selectBudgetOverview } from '../features/projects/projectSlice';
import { fetchAchievementStats, selectAchievementStats, selectAchievementLoading } from '../features/achievements/achievementSlice';
import { fetchEquipmentStats, selectEquipmentStats, selectEquipmentLoading } from '../features/equipment/equipmentSlice';
import { fetchLatestNotices, selectLatestNotices, selectNoticeLoading } from '../features/notices/noticeSlice';
import dayjs from 'dayjs';

const Dashboard = () => {
  const dispatch = useDispatch();
  
  const personnelStats = useSelector(selectPersonnelStats);
  const projectStats = useSelector(selectProjectStats);
  const budgetOverview = useSelector(selectBudgetOverview);
  const achievementStats = useSelector(selectAchievementStats);
  const equipmentStats = useSelector(selectEquipmentStats);
  const latestNotices = useSelector(selectLatestNotices);
  
  const personnelLoading = useSelector(selectPersonnelLoading);
  const projectLoading = useSelector(selectProjectLoading);
  const achievementLoading = useSelector(selectAchievementLoading);
  const equipmentLoading = useSelector(selectEquipmentLoading);
  const noticeLoading = useSelector(selectNoticeLoading);

  useEffect(() => {
    dispatch(fetchPersonnelStats())
      .unwrap()
      .catch(() => message.error('获取人员统计失败'));
    dispatch(fetchProjectStats())
      .unwrap()
      .catch(() => message.error('获取项目统计失败'));
    dispatch(fetchBudgetOverview())
      .unwrap()
      .catch(() => {});
    dispatch(fetchAchievementStats())
      .unwrap()
      .catch(() => message.error('获取成果统计失败'));
    dispatch(fetchEquipmentStats())
      .unwrap()
      .catch(() => message.error('获取设备统计失败'));
    dispatch(fetchLatestNotices({ limit: 5 }))
      .unwrap()
      .catch(() => message.error('获取最新公告失败'));
  }, [dispatch]);

  const getStatusTag = (status) => {
    const statusMap = {
      '进行中': 'processing',
      '立项': 'success',
      '申请中': 'warning',
      '结题': 'default',
      '可用': 'success',
      '借用中': 'warning',
      '维护中': 'processing',
      '待审核': 'warning',
      '审核通过': 'success',
      '审核驳回': 'error',
    };
    return <Tag color={statusMap[status] || 'default'}>{status}</Tag>;
  };

  const noticeColumns = [
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (type) => <Tag>{type}</Tag>,
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      width: 100,
      render: (priority) => {
        const color = priority === '紧急' ? 'red' : priority === '重要' ? 'orange' : 'default';
        return <Tag color={color}>{priority}</Tag>;
      },
    },
    {
      title: '发布时间',
      dataIndex: 'publishDate',
      key: 'publishDate',
      width: 180,
      render: (date) => dayjs(date).format('YYYY-MM-DD HH:mm'),
    },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 24, fontSize: 24, fontWeight: 600 }}>仪表盘</h2>
      
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={6}>
          <Spin spinning={personnelLoading}>
            <Card className="stat-card">
              <Statistic
                title="人员总数"
                value={personnelStats?.total || 0}
                prefix={<TeamOutlined style={{ color: '#1890ff' }} />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Spin>
        </Col>
        
        <Col xs={24} sm={12} md={6}>
          <Spin spinning={projectLoading}>
            <Card className="stat-card">
              <Statistic
                title="项目总数"
                value={projectStats?.total || 0}
                prefix={<ProjectOutlined style={{ color: '#52c41a' }} />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Spin>
        </Col>
        
        <Col xs={24} sm={12} md={6}>
          <Spin spinning={achievementLoading}>
            <Card className="stat-card">
              <Statistic
                title="成果总数"
                value={achievementStats?.total || 0}
                prefix={<TrophyOutlined style={{ color: '#faad14' }} />}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Spin>
        </Col>
        
        <Col xs={24} sm={12} md={6}>
          <Spin spinning={equipmentLoading}>
            <Card className="stat-card">
              <Statistic
                title="设备总数"
                value={equipmentStats?.total || 0}
                prefix={<ToolOutlined style={{ color: '#722ed1' }} />}
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Spin>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="项目预算概览" className="chart-container">
            <Spin spinning={projectLoading}>
              <Row gutter={[16, 16]}>
                <Col span={12}>
                  <Statistic
                    title="总预算"
                    value={projectStats?.budgetSummary?.total || 0}
                    prefix={<DollarOutlined />}
                    precision={2}
                    suffix="万元"
                  />
                </Col>
                <Col span={12}>
                  <Statistic
                    title="已使用"
                    value={projectStats?.budgetSummary?.used || 0}
                    prefix={<DollarOutlined />}
                    precision={2}
                    suffix="万元"
                    valueStyle={{ color: '#fa8c16' }}
                  />
                </Col>
              </Row>
              <div style={{ marginTop: 16 }}>
                {projectStats?.byType?.map((item, index) => (
                  <div key={index} style={{ marginBottom: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span>{item._id}</span>
                      <span>{item.count} 个项目</span>
                    </div>
                    <div style={{ background: '#f0f0f0', height: 8, borderRadius: 4 }}>
                      <div
                        style={{
                          background: ['#1890ff', '#52c41a', '#faad14', '#722ed1', '#eb2f96'][index % 5],
                          height: '100%',
                          borderRadius: 4,
                          width: `${Math.min((item.count / (projectStats?.total || 1)) * 100, 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Spin>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card title="设备价值概览" className="chart-container">
            <Spin spinning={equipmentLoading}>
              <Statistic
                title="设备总价值"
                value={equipmentStats?.totalValue || 0}
                prefix={<DollarOutlined />}
                precision={2}
                suffix="元"
                style={{ marginBottom: 24 }}
              />
              <div style={{ marginTop: 16 }}>
                {equipmentStats?.byStatus?.map((item, index) => (
                  <div key={index} style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                    {getStatusTag(item._id)}
                    <span style={{ marginLeft: 8 }}>{item.count} 台</span>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 24 }}>
                <h4 style={{ marginBottom: 12 }}>按类型分布</h4>
                {equipmentStats?.byType?.map((item, index) => (
                  <div key={index} style={{ marginBottom: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span>{item._id}</span>
                      <span>{item.count} 台</span>
                    </div>
                    <div style={{ background: '#f0f0f0', height: 8, borderRadius: 4 }}>
                      <div
                        style={{
                          background: ['#1890ff', '#52c41a', '#faad14', '#722ed1', '#eb2f96'][index % 5],
                          height: '100%',
                          borderRadius: 4,
                          width: `${Math.min((item.count / (equipmentStats?.total || 1)) * 100, 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Spin>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card 
            title={
              <span>
                <FundOutlined style={{ marginRight: 8 }} />
                经费使用率排行
              </span>
            } 
            className="chart-container"
          >
            <Spin spinning={projectLoading}>
              {budgetOverview?.projectsByUsageRate?.length > 0 ? (
                <div style={{ maxHeight: 400, overflow: 'auto' }}>
                  {budgetOverview.projectsByUsageRate.slice(0, 10).map((project, index) => (
                    <div key={project._id} style={{ marginBottom: 16, paddingBottom: 16, borderBottom: index < 9 ? '1px solid #f0f0f0' : 'none' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <span style={{ fontWeight: 500 }}>
                          {index + 1}. {project.name}
                        </span>
                        <Tag color={project.budgetUsageRate >= 100 ? 'red' : project.budgetUsageRate >= 80 ? 'orange' : 'blue'}>
                          {project.budgetUsageRate}%
                        </Tag>
                      </div>
                      <Progress
                        percent={Math.min(project.budgetUsageRate, 100)}
                        size="small"
                        status={project.budgetUsageRate >= 100 ? 'exception' : project.budgetUsageRate >= 80 ? 'active' : 'normal'}
                        format={() => `${project.usedBudget}/${project.totalBudget} 万`}
                      />
                      <div style={{ marginTop: 4, fontSize: 12, color: '#999' }}>
                        负责人: {project.leader?.name || '-'} | 剩余预算: ¥{project.remainingBudget?.toLocaleString() || 0} 万
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <Empty description="暂无项目数据" />
              )}
            </Spin>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card 
            title={
              <span>
                <WarningOutlined style={{ marginRight: 8, color: '#faad14' }} />
                经费预警项目
              </span>
            } 
            className="chart-container"
          >
            <Spin spinning={projectLoading}>
              {(budgetOverview?.overBudgetProjects?.length > 0 || budgetOverview?.nearOverBudgetProjects?.length > 0) ? (
                <div style={{ maxHeight: 400, overflow: 'auto' }}>
                  {budgetOverview.overBudgetProjects?.length > 0 && (
                    <div style={{ marginBottom: 16 }}>
                      <Alert
                        message={`已超支项目 (${budgetOverview.overBudgetProjects.length}个)`}
                        type="error"
                        showIcon
                        style={{ marginBottom: 12 }}
                      />
                      {budgetOverview.overBudgetProjects.map((project, index) => (
                        <div key={project._id} style={{ marginBottom: 12, padding: 12, background: '#fff2f0', borderRadius: 4 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                            <span style={{ fontWeight: 500, color: '#ff4d4f' }}>{project.name}</span>
                            <Tag color="red">超支 {project.budgetUsageRate - 100}%</Tag>
                          </div>
                          <div style={{ fontSize: 12, color: '#666' }}>
                            预算: ¥{project.totalBudget?.toLocaleString()}万 | 已使用: ¥{project.usedBudget?.toLocaleString()}万
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {budgetOverview.nearOverBudgetProjects?.length > 0 && (
                    <div>
                      <Alert
                        message={`即将超支项目 (${budgetOverview.nearOverBudgetProjects.length}个)`}
                        type="warning"
                        showIcon
                        style={{ marginBottom: 12 }}
                      />
                      {budgetOverview.nearOverBudgetProjects.map((project, index) => (
                        <div key={project._id} style={{ marginBottom: 12, padding: 12, background: '#fffbe6', borderRadius: 4 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                            <span style={{ fontWeight: 500, color: '#faad14' }}>{project.name}</span>
                            <Tag color="orange">使用率 {project.budgetUsageRate}%</Tag>
                          </div>
                          <div style={{ fontSize: 12, color: '#666' }}>
                            预算: ¥{project.totalBudget?.toLocaleString()}万 | 剩余: ¥{project.remainingBudget?.toLocaleString()}万
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <Empty description="暂无经费预警项目" />
              )}
            </Spin>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={24}>
          <Card title="最新公告" className="chart-container">
            <Spin spinning={noticeLoading}>
              <Table
                columns={noticeColumns}
                dataSource={latestNotices || []}
                rowKey="_id"
                pagination={false}
                size="small"
              />
            </Spin>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;