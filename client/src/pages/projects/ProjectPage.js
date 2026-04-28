import React, { useEffect, useState } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  InputNumber,
  message,
  Space,
  Popconfirm,
  Tag,
  Card,
  Row,
  Col,
  Divider,
  List,
  Progress,
  Tabs,
  Statistic,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  SearchOutlined,
  ReloadOutlined,
  DollarOutlined,
  FundOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchProjects,
  createProject,
  updateProject,
  deleteProject,
  fetchProjectAchievements,
  selectProjectList,
  selectProjectPagination,
  selectProjectLoading,
  selectCurrentUser,
  selectProjectAchievements,
} from '../../features/projects/projectSlice';
import { fetchPersonnel, selectPersonnelList } from '../../features/personnel/personnelSlice';
import { projectApi } from '../../services/api';
import dayjs from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;
const { Search } = Input;
const { TabPane } = Tabs;

const budgetCategories = ['设备费', '材料费', '差旅费', '会议费', '劳务费', '其他'];

const ProjectPage = () => {
  const dispatch = useDispatch();
  const projectList = useSelector(selectProjectList);
  const pagination = useSelector(selectProjectPagination);
  const loading = useSelector(selectProjectLoading);
  const personnelList = useSelector(selectPersonnelList);
  const currentUser = useSelector(selectCurrentUser);
  const projectAchievements = useSelector(selectProjectAchievements);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [currentProject, setCurrentProject] = useState(null);
  const [currentBudgetAllocation, setCurrentBudgetAllocation] = useState(null);
  const [budgetMode, setBudgetMode] = useState('create');
  const [mode, setMode] = useState('create');
  const [form] = Form.useForm();
  const [budgetForm] = Form.useForm();
  const [searchParams, setSearchParams] = useState({
    search: '',
    type: '',
    status: '',
  });
  const [budgetAllocations, setBudgetAllocations] = useState([]);
  const [budgetSummary, setBudgetSummary] = useState({
    totalBudget: 0,
    totalUsed: 0,
  });
  const [budgetLoading, setBudgetLoading] = useState(false);

  const isAdmin = currentUser?.role === 'admin';
  const isManager = currentUser?.role === 'manager' || isAdmin;

  useEffect(() => {
    loadProjects(1);
    dispatch(fetchPersonnel({ page: 1, limit: 100 }));
  }, [dispatch]);

  useEffect(() => {
    loadProjects(1);
  }, [searchParams]);

  const loadProjects = (page = 1) => {
    dispatch(fetchProjects({
      page,
      limit: 10,
      ...searchParams,
    }));
  };

  const loadBudgetAllocations = async (projectId) => {
    setBudgetLoading(true);
    try {
      const response = await projectApi.getBudgetAllocations(projectId);
      setBudgetAllocations(response.data.budgetAllocations || []);
      setBudgetSummary({
        totalBudget: response.data.totalBudget || 0,
        totalUsed: response.data.totalUsed || 0,
      });
    } catch (error) {
      message.error('获取预算分配失败');
    } finally {
      setBudgetLoading(false);
    }
  };

  const handleTableChange = (pagination) => {
    loadProjects(pagination.current);
  };

  const handleSearch = (value) => {
    setSearchParams(prev => ({ ...prev, search: value }));
  };

  const handleFilterChange = (key, value) => {
    setSearchParams(prev => ({ ...prev, [key]: value || '' }));
  };

  const handleCreate = () => {
    setMode('create');
    setCurrentProject(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setMode('edit');
    setCurrentProject(record);
    form.setFieldsValue({
      ...record,
      applicationDate: record.applicationDate ? dayjs(record.applicationDate) : null,
      approvalDate: record.approvalDate ? dayjs(record.approvalDate) : null,
      startDate: record.startDate ? dayjs(record.startDate) : null,
      endDate: record.endDate ? dayjs(record.endDate) : null,
      members: record.members?.map(m => m._id) || [],
    });
    setIsModalOpen(true);
  };

  const handleDetail = (record) => {
    setCurrentProject(record);
    loadBudgetAllocations(record._id);
    dispatch(fetchProjectAchievements(record._id));
    setIsDetailOpen(true);
  };

  const handleDelete = (id) => {
    dispatch(deleteProject(id))
      .unwrap()
      .then(() => {
        message.success('删除成功');
      })
      .catch((error) => {
        message.error(error || '删除失败');
      });
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      const submitData = {
        ...values,
        applicationDate: values.applicationDate?.toISOString(),
        approvalDate: values.approvalDate?.toISOString(),
        startDate: values.startDate?.toISOString(),
        endDate: values.endDate?.toISOString(),
      };

      if (mode === 'create') {
        await dispatch(createProject(submitData)).unwrap();
        message.success('创建成功');
      } else {
        await dispatch(updateProject({ id: currentProject._id, data: submitData })).unwrap();
        message.success('更新成功');
      }

      setIsModalOpen(false);
    } catch (error) {
      message.error(error || '操作失败');
    }
  };

  const handleCreateBudget = () => {
    setBudgetMode('create');
    setCurrentBudgetAllocation(null);
    budgetForm.resetFields();
    setIsBudgetModalOpen(true);
  };

  const handleEditBudget = (record) => {
    setBudgetMode('edit');
    setCurrentBudgetAllocation(record);
    budgetForm.setFieldsValue({
      ...record,
    });
    setIsBudgetModalOpen(true);
  };

  const handleDeleteBudget = async (allocationId) => {
    try {
      await projectApi.deleteBudgetAllocation(currentProject._id, allocationId);
      message.success('删除成功');
      loadBudgetAllocations(currentProject._id);
    } catch (error) {
      message.error(error.response?.data?.message || '删除失败');
    }
  };

  const handleBudgetSubmit = async () => {
    try {
      const values = await budgetForm.validateFields();
      
      if (budgetMode === 'create') {
        await projectApi.createBudgetAllocation(currentProject._id, values);
        message.success('创建成功');
      } else {
        await projectApi.updateBudgetAllocation(
          currentProject._id,
          currentBudgetAllocation._id,
          values
        );
        message.success('更新成功');
      }

      setIsBudgetModalOpen(false);
      loadBudgetAllocations(currentProject._id);
    } catch (error) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const getStatusTag = (status) => {
    const colorMap = {
      '申请中': 'warning',
      '立项': 'processing',
      '进行中': 'processing',
      '结题': 'success',
      '终止': 'default',
    };
    return <Tag color={colorMap[status] || 'default'}>{status}</Tag>;
  };

  const getProgressColor = (progress) => {
    const progressNum = parseInt(progress);
    if (progressNum >= 100) return 'success';
    if (progressNum >= 75) return 'active';
    if (progressNum >= 50) return 'active';
    return 'normal';
  };

  const getExecutionProgress = (used, allocated) => {
    if (allocated === 0) return 0;
    return Math.min((used / allocated) * 100, 100);
  };

  const getExecutionColor = (percentage) => {
    if (percentage >= 100) return 'exception';
    if (percentage >= 80) return 'active';
    return 'normal';
  };

  const columns = [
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
      render: (budget) => (
        <span>
          <DollarOutlined style={{ marginRight: 4 }} />
          {budget.toLocaleString()} 万
        </span>
      ),
    },
    {
      title: '进度',
      dataIndex: 'progress',
      key: 'progress',
      width: 120,
      render: (progress) => (
        <Progress
          percent={parseInt(progress)}
          size="small"
          status={getProgressColor(progress)}
        />
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => getStatusTag(status),
    },
    {
      title: '操作',
      key: 'action',
      width: 180,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleDetail(record)}
            size="small"
          >
            查看
          </Button>
          {isManager && (
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
              size="small"
            >
              编辑
            </Button>
          )}
          {isAdmin && (
            <Popconfirm
              title="确定要删除该项目吗？"
              onConfirm={() => handleDelete(record._id)}
              okText="确定"
              cancelText="取消"
            >
              <Button type="link" danger icon={<DeleteOutlined />} size="small">
                删除
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  const budgetColumns = [
    {
      title: '预算类别',
      dataIndex: 'category',
      key: 'category',
      width: 120,
      render: (category) => <Tag color="blue">{category}</Tag>,
    },
    {
      title: '分配金额',
      dataIndex: 'amount',
      key: 'amount',
      width: 120,
      render: (amount) => `${amount?.toLocaleString() || 0} 万`,
    },
    {
      title: '已使用金额',
      dataIndex: 'usedAmount',
      key: 'usedAmount',
      width: 120,
      render: (usedAmount) => `${usedAmount?.toLocaleString() || 0} 万`,
    },
    {
      title: '执行进度',
      key: 'executionProgress',
      width: 200,
      render: (_, record) => {
        const progress = getExecutionProgress(record.usedAmount || 0, record.amount || 0);
        return (
          <Progress
            percent={parseInt(progress.toFixed(0))}
            size="small"
            status={getExecutionColor(progress)}
            format={() => `${record.usedAmount || 0}/${record.amount || 0} 万 (${progress.toFixed(1)}%)`}
          />
        );
      },
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      render: (description) => description || '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          {isManager && (
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => handleEditBudget(record)}
              size="small"
            >
              编辑
            </Button>
          )}
          {isManager && (
            <Popconfirm
              title="确定要删除该预算分配吗？"
              onConfirm={() => handleDeleteBudget(record._id)}
              okText="确定"
              cancelText="取消"
            >
              <Button type="link" danger icon={<DeleteOutlined />} size="small">
                删除
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  const projectTypes = ['国家级', '省部级', '市级', '企业合作', '自主研发'];
  const projectStatuses = ['申请中', '立项', '进行中', '结题', '终止'];
  const progressOptions = ['0%', '25%', '50%', '75%', '100%'];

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
      width: 200,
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
  ];

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">项目管理</h2>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={() => loadProjects(1)}>
            刷新
          </Button>
          {isManager && (
            <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
              新增项目
            </Button>
          )}
        </Space>
      </div>

      <Card className="search-form" style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={8}>
            <Search
              placeholder="搜索项目名称、编号"
              allowClear
              onSearch={handleSearch}
              enterButton={<SearchOutlined />}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Select
              placeholder="选择项目类型"
              allowClear
              style={{ width: '100%' }}
              onChange={(value) => handleFilterChange('type', value)}
            >
              {projectTypes.map(type => (
                <Option key={type} value={type}>{type}</Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Select
              placeholder="选择状态"
              allowClear
              style={{ width: '100%' }}
              onChange={(value) => handleFilterChange('status', value)}
            >
              {projectStatuses.map(status => (
                <Option key={status} value={status}>{status}</Option>
              ))}
            </Select>
          </Col>
        </Row>
      </Card>

      <Card className="table-container">
        <Table
          columns={columns}
          dataSource={projectList}
          rowKey="_id"
          loading={loading}
          pagination={{
            current: pagination.page,
            pageSize: pagination.limit,
            total: pagination.total,
            showSizeChanger: false,
            showTotal: (total) => `共 ${total} 条`,
          }}
          onChange={handleTableChange}
          scroll={{ x: 1200 }}
        />
      </Card>

      <Modal
        title={mode === 'create' ? '新增项目' : '编辑项目'}
        open={isModalOpen}
        onOk={handleSubmit}
        onCancel={() => setIsModalOpen(false)}
        width={800}
        okText="确定"
        cancelText="取消"
      >
        <Form
          form={form}
          layout="vertical"
          className="modal-form"
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="projectId"
                label="项目编号"
                rules={[{ required: true, message: '请输入项目编号' }]}
              >
                <Input placeholder="请输入项目编号" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="type"
                label="项目类型"
                rules={[{ required: true, message: '请选择项目类型' }]}
              >
                <Select placeholder="请选择项目类型">
                  {projectTypes.map(type => (
                    <Option key={type} value={type}>{type}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            name="name"
            label="项目名称"
            rules={[{ required: true, message: '请输入项目名称' }]}
          >
            <Input placeholder="请输入项目名称" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="leader"
                label="项目负责人"
                rules={[{ required: true, message: '请选择项目负责人' }]}
              >
                <Select placeholder="请选择项目负责人" showSearch optionFilterProp="children">
                  {personnelList.map(p => (
                    <Option key={p._id} value={p._id}>{p.name} - {p.department}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="status"
                label="项目状态"
                rules={[{ required: true, message: '请选择状态' }]}
              >
                <Select placeholder="请选择状态">
                  {projectStatuses.map(status => (
                    <Option key={status} value={status}>{status}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="totalBudget"
                label="总预算（万元）"
                rules={[{ required: true, message: '请输入总预算' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="请输入总预算"
                  min={0}
                  precision={2}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="progress"
                label="进度"
              >
                <Select placeholder="请选择进度">
                  {progressOptions.map(p => (
                    <Option key={p} value={p}>{p}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            name="members"
            label="项目成员"
          >
            <Select
              mode="multiple"
              placeholder="请选择项目成员"
              showSearch
              optionFilterProp="children"
            >
              {personnelList.map(p => (
                <Option key={p._id} value={p._id}>{p.name} - {p.department}</Option>
              ))}
            </Select>
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="applicationDate" label="申请日期">
                <DatePicker style={{ width: '100%' }} placeholder="请选择申请日期" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="approvalDate" label="批准日期">
                <DatePicker style={{ width: '100%' }} placeholder="请选择批准日期" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="startDate" label="开始日期">
                <DatePicker style={{ width: '100%' }} placeholder="请选择开始日期" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="endDate" label="结束日期">
                <DatePicker style={{ width: '100%' }} placeholder="请选择结束日期" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="objectives" label="项目目标">
            <TextArea placeholder="请输入项目目标" rows={3} />
          </Form.Item>
          <Form.Item name="description" label="项目描述">
            <TextArea placeholder="请输入项目描述" rows={4} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="项目详情"
        open={isDetailOpen}
        onCancel={() => setIsDetailOpen(false)}
        footer={null}
        width={900}
      >
        {currentProject && (
          <div className="detail-drawer">
            <Tabs defaultActiveKey="basic">
              <TabPane
                tab={
                  <span>
                    <EyeOutlined /> 基本信息
                  </span>
                }
                key="basic"
              >
                <div style={{ marginBottom: 24 }}>
                  <h3 style={{ marginBottom: 16, color: '#1890ff' }}>基本信息</h3>
                  <Row gutter={16}>
                    <Col span={8}>
                      <p><strong>项目编号：</strong>{currentProject.projectId}</p>
                    </Col>
                    <Col span={8}>
                      <p><strong>类型：</strong><Tag>{currentProject.type}</Tag></p>
                    </Col>
                    <Col span={8}>
                      <p><strong>状态：</strong>{getStatusTag(currentProject.status)}</p>
                    </Col>
                  </Row>
                  <p><strong>项目名称：</strong>{currentProject.name}</p>
                  <Row gutter={16}>
                    <Col span={12}>
                      <p><strong>负责人：</strong>{currentProject.leader?.name || '-'}</p>
                    </Col>
                    <Col span={12}>
                      <p><strong>总预算：</strong>{currentProject.totalBudget} 万元</p>
                    </Col>
                  </Row>
                  <p><strong>进度：</strong></p>
                  <Progress
                    percent={parseInt(currentProject.progress)}
                    status={getProgressColor(currentProject.progress)}
                  />
                </div>

                <Divider />

                <div style={{ marginBottom: 24 }}>
                  <h3 style={{ marginBottom: 16, color: '#1890ff' }}>日期信息</h3>
                  <Row gutter={16}>
                    <Col span={12}>
                      <p><strong>申请日期：</strong>{currentProject.applicationDate ? dayjs(currentProject.applicationDate).format('YYYY-MM-DD') : '-'}</p>
                    </Col>
                    <Col span={12}>
                      <p><strong>批准日期：</strong>{currentProject.approvalDate ? dayjs(currentProject.approvalDate).format('YYYY-MM-DD') : '-'}</p>
                    </Col>
                  </Row>
                  <Row gutter={16}>
                    <Col span={12}>
                      <p><strong>开始日期：</strong>{currentProject.startDate ? dayjs(currentProject.startDate).format('YYYY-MM-DD') : '-'}</p>
                    </Col>
                    <Col span={12}>
                      <p><strong>结束日期：</strong>{currentProject.endDate ? dayjs(currentProject.endDate).format('YYYY-MM-DD') : '-'}</p>
                    </Col>
                  </Row>
                </div>

                <Divider />

                <div style={{ marginBottom: 24 }}>
                  <h3 style={{ marginBottom: 16, color: '#1890ff' }}>项目成员</h3>
                  {currentProject.members?.length > 0 ? (
                    <List
                      size="small"
                      dataSource={currentProject.members}
                      renderItem={(member) => (
                        <List.Item>{member.name} - {member.title}</List.Item>
                      )}
                    />
                  ) : (
                    <p style={{ color: '#999' }}>暂无成员</p>
                  )}
                </div>

                <Divider />

                <div style={{ marginBottom: 24 }}>
                  <h3 style={{ marginBottom: 16, color: '#1890ff' }}>项目描述</h3>
                  <p>{currentProject.description || '暂无描述'}</p>
                </div>

                {currentProject.objectives && (
                  <>
                    <Divider />
                    <div>
                      <h3 style={{ marginBottom: 16, color: '#1890ff' }}>项目目标</h3>
                      <p>{currentProject.objectives}</p>
                    </div>
                  </>
                )}
              </TabPane>

              <TabPane
                tab={
                  <span>
                    <FundOutlined /> 预算分配
                  </span>
                }
                key="budget"
              >
                <div>
                  <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0, color: '#1890ff' }}>预算分配与执行进度</h3>
                    {isManager && (
                      <Button type="primary" icon={<PlusOutlined />} onClick={handleCreateBudget}>
                        添加预算分配
                      </Button>
                    )}
                  </div>

                  <Card style={{ marginBottom: 16 }}>
                    <Row gutter={16}>
                      <Col span={8}>
                        <Statistic
                          title="总预算"
                          value={budgetSummary.totalBudget}
                          suffix="万元"
                          prefix={<DollarOutlined />}
                          valueStyle={{ color: '#1890ff' }}
                        />
                      </Col>
                      <Col span={8}>
                        <Statistic
                          title="已使用"
                          value={budgetSummary.totalUsed}
                          suffix="万元"
                          prefix={<DollarOutlined />}
                          valueStyle={{ color: '#fa8c16' }}
                        />
                      </Col>
                      <Col span={8}>
                        <Statistic
                          title="总体执行率"
                          value={budgetSummary.totalBudget > 0 ? (budgetSummary.totalUsed / budgetSummary.totalBudget * 100).toFixed(1) : 0}
                          suffix="%"
                          valueStyle={{ 
                            color: budgetSummary.totalBudget > 0 && (budgetSummary.totalUsed / budgetSummary.totalBudget) >= 0.8 ? '#fa8c16' : '#52c41a' 
                          }}
                        />
                      </Col>
                    </Row>
                  </Card>

                  <Table
                    columns={budgetColumns}
                    dataSource={budgetAllocations}
                    rowKey="_id"
                    loading={budgetLoading}
                    pagination={false}
                    scroll={{ x: 900 }}
                    locale={{
                      emptyText: '暂无预算分配记录，请点击"添加预算分配"按钮创建'
                    }}
                  />
                </div>
              </TabPane>

              <TabPane
                tab={
                  <span>
                    <TrophyOutlined /> 关联成果
                  </span>
                }
                key="achievements"
              >
                <div>
                  <h3 style={{ marginBottom: 16, color: '#1890ff' }}>项目关联成果列表</h3>
                  <Table
                    columns={achievementColumns}
                    dataSource={projectAchievements}
                    rowKey="_id"
                    loading={loading}
                    pagination={false}
                    scroll={{ x: 700 }}
                    locale={{
                      emptyText: '暂无关联成果'
                    }}
                  />
                </div>
              </TabPane>
            </Tabs>
          </div>
        )}
      </Modal>

      <Modal
        title={budgetMode === 'create' ? '添加预算分配' : '编辑预算分配'}
        open={isBudgetModalOpen}
        onOk={handleBudgetSubmit}
        onCancel={() => setIsBudgetModalOpen(false)}
        width={600}
        okText="确定"
        cancelText="取消"
      >
        <Form
          form={budgetForm}
          layout="vertical"
          className="modal-form"
        >
          <Form.Item
            name="category"
            label="预算类别"
            rules={[{ required: true, message: '请选择预算类别' }]}
          >
            <Select placeholder="请选择预算类别">
              {budgetCategories.map(category => (
                <Option key={category} value={category}>{category}</Option>
              ))}
            </Select>
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="amount"
                label="分配金额（万元）"
                rules={[{ required: true, message: '请输入分配金额' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="请输入分配金额"
                  min={0}
                  precision={2}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="usedAmount"
                label="已使用金额（万元）"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="请输入已使用金额"
                  min={0}
                  precision={2}
                />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            name="description"
            label="描述"
          >
            <TextArea placeholder="请输入描述（可选）" rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ProjectPage;