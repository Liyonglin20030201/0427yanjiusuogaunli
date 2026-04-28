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
  Radio,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, SearchOutlined, ReloadOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchAchievements,
  createAchievement,
  updateAchievement,
  reviewAchievement,
  deleteAchievement,
  selectAchievementList,
  selectAchievementPagination,
  selectAchievementLoading,
  selectCurrentUser,
} from '../../features/achievements/achievementSlice';
import { fetchProjects, selectProjectList } from '../../features/projects/projectSlice';
import dayjs from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;
const { Search } = Input;

const AchievementPage = () => {
  const dispatch = useDispatch();
  const achievementList = useSelector(selectAchievementList);
  const pagination = useSelector(selectAchievementPagination);
  const loading = useSelector(selectAchievementLoading);
  const projectList = useSelector(selectProjectList);
  const currentUser = useSelector(selectCurrentUser);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [currentAchievement, setCurrentAchievement] = useState(null);
  const [mode, setMode] = useState('create');
  const [form] = Form.useForm();
  const [reviewForm] = Form.useForm();
  const [searchParams, setSearchParams] = useState({
    search: '',
    type: '',
    status: '',
  });

  const isAdmin = currentUser?.role === 'admin';
  const isManager = currentUser?.role === 'manager' || isAdmin;

  useEffect(() => {
    loadAchievements(1);
    dispatch(fetchProjects({ page: 1, limit: 100 }));
  }, [dispatch]);

  useEffect(() => {
    loadAchievements(1);
  }, [searchParams]);

  const loadAchievements = (page = 1) => {
    dispatch(fetchAchievements({
      page,
      limit: 10,
      ...searchParams,
    }));
  };

  const handleTableChange = (pagination) => {
    loadAchievements(pagination.current);
  };

  const handleSearch = (value) => {
    setSearchParams(prev => ({ ...prev, search: value }));
  };

  const handleFilterChange = (key, value) => {
    setSearchParams(prev => ({ ...prev, [key]: value || '' }));
  };

  const handleCreate = () => {
    setMode('create');
    setCurrentAchievement(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setMode('edit');
    setCurrentAchievement(record);
    form.setFieldsValue({
      ...record,
      projects: record.projects?.map(p => p._id || p) || [],
      submitDate: record.submitDate ? dayjs(record.submitDate) : null,
      paperDetails: record.paperDetails ? {
        ...record.paperDetails,
        publicationDate: record.paperDetails.publicationDate ? dayjs(record.paperDetails.publicationDate) : null,
      } : null,
      patentDetails: record.patentDetails ? {
        ...record.patentDetails,
        applicationDate: record.patentDetails.applicationDate ? dayjs(record.patentDetails.applicationDate) : null,
        authorizationDate: record.patentDetails.authorizationDate ? dayjs(record.patentDetails.authorizationDate) : null,
      } : null,
      awardDetails: record.awardDetails ? {
        ...record.awardDetails,
        awardDate: record.awardDetails.awardDate ? dayjs(record.awardDetails.awardDate) : null,
      } : null,
    });
    setIsModalOpen(true);
  };

  const handleDetail = (record) => {
    setCurrentAchievement(record);
    setIsDetailOpen(true);
  };

  const handleReview = (record) => {
    setCurrentAchievement(record);
    reviewForm.resetFields();
    setIsReviewModalOpen(true);
  };

  const handleDelete = (id) => {
    dispatch(deleteAchievement(id))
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
        submitDate: values.submitDate?.toISOString(),
        paperDetails: values.paperDetails ? {
          ...values.paperDetails,
          publicationDate: values.paperDetails.publicationDate?.toISOString(),
        } : undefined,
        patentDetails: values.patentDetails ? {
          ...values.patentDetails,
          applicationDate: values.patentDetails.applicationDate?.toISOString(),
          authorizationDate: values.patentDetails.authorizationDate?.toISOString(),
        } : undefined,
        awardDetails: values.awardDetails ? {
          ...values.awardDetails,
          awardDate: values.awardDetails.awardDate?.toISOString(),
        } : undefined,
      };

      if (mode === 'create') {
        await dispatch(createAchievement(submitData)).unwrap();
        message.success('提交成功');
      } else {
        await dispatch(updateAchievement({ id: currentAchievement._id, data: submitData })).unwrap();
        message.success('更新成功');
      }

      setIsModalOpen(false);
    } catch (error) {
      message.error(error || '操作失败');
    }
  };

  const handleReviewSubmit = async () => {
    try {
      const values = await reviewForm.validateFields();
      
      await dispatch(reviewAchievement({
        id: currentAchievement._id,
        data: values,
      })).unwrap();
      
      message.success(`成果已${values.status === '审核通过' ? '通过' : '驳回'}`);
      setIsReviewModalOpen(false);
    } catch (error) {
      message.error(error || '审核失败');
    }
  };

  const getStatusTag = (status) => {
    const colorMap = {
      '待审核': 'warning',
      '审核通过': 'success',
      '审核驳回': 'error',
    };
    return <Tag color={colorMap[status] || 'default'}>{status}</Tag>;
  };

  const columns = [
    {
      title: '成果编号',
      dataIndex: 'achievementId',
      key: 'achievementId',
      width: 120,
    },
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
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
      title: '作者',
      dataIndex: 'authorNames',
      key: 'authorNames',
      width: 150,
      ellipsis: true,
    },
    {
      title: '关联项目',
      dataIndex: 'projects',
      key: 'projects',
      width: 200,
      render: (projects) => {
        if (!projects || projects.length === 0) return '-';
        return (
          <Space size={[0, 4]} wrap>
            {projects.slice(0, 2).map((p, idx) => (
              <Tag key={idx} size="small">{p?.name || p}</Tag>
            ))}
            {projects.length > 2 && <Tag size="small">+{projects.length - 2}</Tag>}
          </Space>
        );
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
      render: (status) => getStatusTag(status),
    },
    {
      title: '操作',
      key: 'action',
      width: 220,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small" wrap>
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
          {isManager && record.status === '待审核' && (
            <Button
              type="link"
              icon={<CheckOutlined />}
              onClick={() => handleReview(record)}
              size="small"
            >
              审核
            </Button>
          )}
          {isAdmin && (
            <Popconfirm
              title="确定要删除该成果吗？"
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

  const achievementTypes = ['论文', '专利', '奖项'];
  const achievementStatuses = ['待审核', '审核通过', '审核驳回'];
  const patentTypes = ['发明专利', '实用新型', '外观设计'];
  const awardLevels = ['国家级', '省部级', '市级', '行业级', '校级'];

  const [selectedType, setSelectedType] = useState('论文');

  const handleTypeChange = (value) => {
    setSelectedType(value);
  };

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">成果管理</h2>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={() => loadAchievements(1)}>
            刷新
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            提交成果
          </Button>
        </Space>
      </div>

      <Card className="search-form" style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={8}>
            <Search
              placeholder="搜索标题、编号、作者"
              allowClear
              onSearch={handleSearch}
              enterButton={<SearchOutlined />}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Select
              placeholder="选择成果类型"
              allowClear
              style={{ width: '100%' }}
              onChange={(value) => handleFilterChange('type', value)}
            >
              {achievementTypes.map(type => (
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
              {achievementStatuses.map(status => (
                <Option key={status} value={status}>{status}</Option>
              ))}
            </Select>
          </Col>
        </Row>
      </Card>

      <Card className="table-container">
        <Table
          columns={columns}
          dataSource={achievementList}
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
          scroll={{ x: 1300 }}
        />
      </Card>

      <Modal
        title={mode === 'create' ? '提交成果' : '编辑成果'}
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
          initialValues={{ type: '论文' }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="achievementId"
                label="成果编号"
                rules={[{ required: true, message: '请输入成果编号' }]}
              >
                <Input placeholder="请输入成果编号" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="type"
                label="成果类型"
                rules={[{ required: true, message: '请选择成果类型' }]}
              >
                <Select placeholder="请选择成果类型" onChange={handleTypeChange}>
                  {achievementTypes.map(type => (
                    <Option key={type} value={type}>{type}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            name="title"
            label="标题"
            rules={[{ required: true, message: '请输入标题' }]}
          >
            <Input placeholder="请输入标题" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="authorNames"
                label="作者"
                rules={[{ required: true, message: '请输入作者' }]}
              >
                <Input placeholder="请输入作者，多个用逗号分隔" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="projects"
                label="关联项目"
              >
                <Select 
                  placeholder="请选择关联项目（可多选）" 
                  allowClear 
                  showSearch 
                  optionFilterProp="children"
                  mode="multiple"
                  maxTagCount={2}
                >
                  {projectList.map(p => (
                    <Option key={p._id} value={p._id}>{p.name}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="submitDate" label="提交日期">
                <DatePicker style={{ width: '100%' }} placeholder="请选择提交日期" />
              </Form.Item>
            </Col>
          </Row>

          {selectedType === '论文' && (
            <>
              <Divider>论文详情</Divider>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name={['paperDetails', 'journal']} label="期刊名称">
                    <Input placeholder="请输入期刊名称" />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name={['paperDetails', 'volume']} label="卷">
                    <Input placeholder="卷" />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name={['paperDetails', 'issue']} label="期">
                    <Input placeholder="期" />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name={['paperDetails', 'pages']} label="页码">
                    <Input placeholder="页码" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name={['paperDetails', 'publicationDate']} label="发表日期">
                    <DatePicker style={{ width: '100%' }} placeholder="请选择发表日期" />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name={['paperDetails', 'doi']} label="DOI">
                    <Input placeholder="DOI" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name={['paperDetails', 'impactFactor']} label="影响因子">
                    <InputNumber style={{ width: '100%' }} placeholder="影响因子" min={0} precision={3} />
                  </Form.Item>
                </Col>
              </Row>
            </>
          )}

          {selectedType === '专利' && (
            <>
              <Divider>专利详情</Divider>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name={['patentDetails', 'patentNumber']} label="专利号">
                    <Input placeholder="请输入专利号" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name={['patentDetails', 'patentType']} label="专利类型">
                    <Select placeholder="请选择专利类型">
                      {patentTypes.map(type => (
                        <Option key={type} value={type}>{type}</Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name={['patentDetails', 'applicationDate']} label="申请日期">
                    <DatePicker style={{ width: '100%' }} placeholder="请选择申请日期" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name={['patentDetails', 'authorizationDate']} label="授权日期">
                    <DatePicker style={{ width: '100%' }} placeholder="请选择授权日期" />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item name={['patentDetails', 'applicant']} label="申请人">
                <Input placeholder="请输入申请人" />
              </Form.Item>
            </>
          )}

          {selectedType === '奖项' && (
            <>
              <Divider>奖项详情</Divider>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name={['awardDetails', 'awardName']} label="奖项名称">
                    <Input placeholder="请输入奖项名称" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name={['awardDetails', 'awardLevel']} label="奖项级别">
                    <Select placeholder="请选择奖项级别">
                      {awardLevels.map(level => (
                        <Option key={level} value={level}>{level}</Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name={['awardDetails', 'awardDate']} label="获奖日期">
                    <DatePicker style={{ width: '100%' }} placeholder="请选择获奖日期" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name={['awardDetails', 'awardAmount']} label="奖金金额">
                    <InputNumber style={{ width: '100%' }} placeholder="奖金金额" min={0} precision={2} />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item name={['awardDetails', 'awardingOrganization']} label="颁奖机构">
                <Input placeholder="请输入颁奖机构" />
              </Form.Item>
            </>
          )}

          <Form.Item name="description" label="描述">
            <TextArea placeholder="请输入描述" rows={4} />
          </Form.Item>
          <Form.Item name="keywords" label="关键词">
            <Select
              mode="tags"
              placeholder="请输入关键词，回车确认"
              style={{ width: '100%' }}
              tokenSeparators={[',']}
            />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="成果审核"
        open={isReviewModalOpen}
        onOk={handleReviewSubmit}
        onCancel={() => setIsReviewModalOpen(false)}
        width={500}
        okText="确定"
        cancelText="取消"
      >
        <Form
          form={reviewForm}
          layout="vertical"
          initialValues={{ status: '审核通过' }}
        >
          <Form.Item
            name="status"
            label="审核结果"
            rules={[{ required: true, message: '请选择审核结果' }]}
          >
            <Radio.Group>
              <Radio.Button value="审核通过" style={{ color: '#52c41a' }}>
                <CheckOutlined /> 审核通过
              </Radio.Button>
              <Radio.Button value="审核驳回" style={{ color: '#ff4d4f' }}>
                <CloseOutlined /> 审核驳回
              </Radio.Button>
            </Radio.Group>
          </Form.Item>
          <Form.Item
            name="reviewComment"
            label="审核意见"
          >
            <TextArea placeholder="请输入审核意见（可选）" rows={4} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="成果详情"
        open={isDetailOpen}
        onCancel={() => setIsDetailOpen(false)}
        footer={null}
        width={800}
      >
        {currentAchievement && (
          <div className="detail-drawer">
            <div style={{ marginBottom: 24 }}>
              <h3 style={{ marginBottom: 16, color: '#1890ff' }}>基本信息</h3>
              <Row gutter={16}>
                <Col span={8}>
                  <p><strong>成果编号：</strong>{currentAchievement.achievementId}</p>
                </Col>
                <Col span={8}>
                  <p><strong>类型：</strong><Tag>{currentAchievement.type}</Tag></p>
                </Col>
                <Col span={8}>
                  <p><strong>状态：</strong>{getStatusTag(currentAchievement.status)}</p>
                </Col>
              </Row>
              <p><strong>标题：</strong>{currentAchievement.title}</p>
              <p><strong>作者：</strong>{currentAchievement.authorNames}</p>
              <Row gutter={16}>
                <Col span={12}>
                  <p>
                    <strong>关联项目：</strong>
                    {currentAchievement.projects && currentAchievement.projects.length > 0 ? (
                      <Space wrap>
                        {currentAchievement.projects.map((p, idx) => (
                          <Tag key={idx}>{p?.name || p}</Tag>
                        ))}
                      </Space>
                    ) : '-'}
                  </p>
                </Col>
                <Col span={12}>
                  <p><strong>提交日期：</strong>{currentAchievement.submitDate ? dayjs(currentAchievement.submitDate).format('YYYY-MM-DD') : '-'}</p>
                </Col>
              </Row>
            </div>

            {currentAchievement.paperDetails && (
              <>
                <Divider />
                <div style={{ marginBottom: 24 }}>
                  <h3 style={{ marginBottom: 16, color: '#1890ff' }}>论文详情</h3>
                  <Row gutter={16}>
                    <Col span={12}>
                      <p><strong>期刊：</strong>{currentAchievement.paperDetails.journal || '-'}</p>
                    </Col>
                    <Col span={12}>
                      <p><strong>卷期：</strong>{currentAchievement.paperDetails.volume || '-'}{currentAchievement.paperDetails.issue ? `(${currentAchievement.paperDetails.issue})` : ''}</p>
                    </Col>
                  </Row>
                  <Row gutter={16}>
                    <Col span={12}>
                      <p><strong>发表日期：</strong>{currentAchievement.paperDetails.publicationDate ? dayjs(currentAchievement.paperDetails.publicationDate).format('YYYY-MM-DD') : '-'}</p>
                    </Col>
                    <Col span={12}>
                      <p><strong>DOI：</strong>{currentAchievement.paperDetails.doi || '-'}</p>
                    </Col>
                  </Row>
                </div>
              </>
            )}

            {currentAchievement.patentDetails && (
              <>
                <Divider />
                <div style={{ marginBottom: 24 }}>
                  <h3 style={{ marginBottom: 16, color: '#1890ff' }}>专利详情</h3>
                  <Row gutter={16}>
                    <Col span={12}>
                      <p><strong>专利号：</strong>{currentAchievement.patentDetails.patentNumber || '-'}</p>
                    </Col>
                    <Col span={12}>
                      <p><strong>专利类型：</strong>{currentAchievement.patentDetails.patentType || '-'}</p>
                    </Col>
                  </Row>
                  <Row gutter={16}>
                    <Col span={12}>
                      <p><strong>申请日期：</strong>{currentAchievement.patentDetails.applicationDate ? dayjs(currentAchievement.patentDetails.applicationDate).format('YYYY-MM-DD') : '-'}</p>
                    </Col>
                    <Col span={12}>
                      <p><strong>授权日期：</strong>{currentAchievement.patentDetails.authorizationDate ? dayjs(currentAchievement.patentDetails.authorizationDate).format('YYYY-MM-DD') : '-'}</p>
                    </Col>
                  </Row>
                </div>
              </>
            )}

            {currentAchievement.awardDetails && (
              <>
                <Divider />
                <div style={{ marginBottom: 24 }}>
                  <h3 style={{ marginBottom: 16, color: '#1890ff' }}>奖项详情</h3>
                  <Row gutter={16}>
                    <Col span={12}>
                      <p><strong>奖项名称：</strong>{currentAchievement.awardDetails.awardName || '-'}</p>
                    </Col>
                    <Col span={12}>
                      <p><strong>奖项级别：</strong>{currentAchievement.awardDetails.awardLevel || '-'}</p>
                    </Col>
                  </Row>
                  <Row gutter={16}>
                    <Col span={12}>
                      <p><strong>获奖日期：</strong>{currentAchievement.awardDetails.awardDate ? dayjs(currentAchievement.awardDetails.awardDate).format('YYYY-MM-DD') : '-'}</p>
                    </Col>
                    <Col span={12}>
                      <p><strong>奖金金额：</strong>{currentAchievement.awardDetails.awardAmount || 0} 元</p>
                    </Col>
                  </Row>
                </div>
              </>
            )}

            {currentAchievement.status !== '待审核' && (
              <>
                <Divider />
                <div>
                  <h3 style={{ marginBottom: 16, color: '#1890ff' }}>审核信息</h3>
                  <Row gutter={16}>
                    <Col span={12}>
                      <p><strong>审核人：</strong>{currentAchievement.reviewer?.name || '-'}</p>
                    </Col>
                    <Col span={12}>
                      <p><strong>审核日期：</strong>{currentAchievement.reviewDate ? dayjs(currentAchievement.reviewDate).format('YYYY-MM-DD') : '-'}</p>
                    </Col>
                  </Row>
                  {currentAchievement.reviewComment && (
                    <p><strong>审核意见：</strong>{currentAchievement.reviewComment}</p>
                  )}
                </div>
              </>
            )}

            {currentAchievement.description && (
              <>
                <Divider />
                <div>
                  <h3 style={{ marginBottom: 16, color: '#1890ff' }}>描述</h3>
                  <p>{currentAchievement.description}</p>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AchievementPage;