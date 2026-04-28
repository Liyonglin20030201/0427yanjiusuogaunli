import React, { useEffect, useState } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  message,
  Space,
  Popconfirm,
  Tag,
  Card,
  Row,
  Col,
  Divider,
  Radio,
  Typography,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, SearchOutlined, ReloadOutlined, SendOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchNotices,
  createNotice,
  updateNotice,
  publishNotice,
  deleteNotice,
  selectNoticeList,
  selectNoticePagination,
  selectNoticeLoading,
  selectCurrentUser,
} from '../../features/notices/noticeSlice';
import dayjs from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;
const { Search } = Input;
const { Title, Paragraph } = Typography;

const NoticePage = () => {
  const dispatch = useDispatch();
  const noticeList = useSelector(selectNoticeList);
  const pagination = useSelector(selectNoticePagination);
  const loading = useSelector(selectNoticeLoading);
  const currentUser = useSelector(selectCurrentUser);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [currentNotice, setCurrentNotice] = useState(null);
  const [mode, setMode] = useState('create');
  const [form] = Form.useForm();
  const [searchParams, setSearchParams] = useState({
    search: '',
    type: '',
    status: '',
    priority: '',
  });

  const isAdmin = currentUser?.role === 'admin';
  const isManager = currentUser?.role === 'manager' || isAdmin;

  useEffect(() => {
    loadNotices(1);
  }, [dispatch]);

  useEffect(() => {
    loadNotices(1);
  }, [searchParams]);

  const loadNotices = (page = 1) => {
    dispatch(fetchNotices({
      page,
      limit: 10,
      ...searchParams,
    }));
  };

  const handleTableChange = (pagination) => {
    loadNotices(pagination.current);
  };

  const handleSearch = (value) => {
    setSearchParams(prev => ({ ...prev, search: value }));
  };

  const handleFilterChange = (key, value) => {
    setSearchParams(prev => ({ ...prev, [key]: value || '' }));
  };

  const handleCreate = () => {
    setMode('create');
    setCurrentNotice(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setMode('edit');
    setCurrentNotice(record);
    form.setFieldsValue({
      ...record,
      publishDate: record.publishDate ? dayjs(record.publishDate) : null,
      expiryDate: record.expiryDate ? dayjs(record.expiryDate) : null,
      academicActivityDetails: record.academicActivityDetails ? {
        ...record.academicActivityDetails,
        activityDate: record.academicActivityDetails.activityDate ? dayjs(record.academicActivityDetails.activityDate) : null,
        registrationDeadline: record.academicActivityDetails.registrationDeadline ? dayjs(record.academicActivityDetails.registrationDeadline) : null,
      } : null,
    });
    setIsModalOpen(true);
  };

  const handleDetail = (record) => {
    setCurrentNotice(record);
    setIsDetailOpen(true);
  };

  const handlePublish = (id) => {
    dispatch(publishNotice(id))
      .unwrap()
      .then(() => {
        message.success('发布成功');
      })
      .catch((error) => {
        message.error(error || '发布失败');
      });
  };

  const handleDelete = (id) => {
    dispatch(deleteNotice(id))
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
        publishDate: values.publishDate?.toISOString(),
        expiryDate: values.expiryDate?.toISOString(),
        academicActivityDetails: values.academicActivityDetails ? {
          ...values.academicActivityDetails,
          activityDate: values.academicActivityDetails.activityDate?.toISOString(),
          registrationDeadline: values.academicActivityDetails.registrationDeadline?.toISOString(),
        } : undefined,
      };

      if (mode === 'create') {
        await dispatch(createNotice(submitData)).unwrap();
        message.success('创建成功');
      } else {
        await dispatch(updateNotice({ id: currentNotice._id, data: submitData })).unwrap();
        message.success('更新成功');
      }

      setIsModalOpen(false);
    } catch (error) {
      message.error(error || '操作失败');
    }
  };

  const getStatusTag = (status) => {
    const colorMap = {
      '草稿': 'default',
      '已发布': 'success',
      '已过期': 'warning',
    };
    return <Tag color={colorMap[status] || 'default'}>{status}</Tag>;
  };

  const getPriorityTag = (priority) => {
    const colorMap = {
      '普通': 'default',
      '重要': 'warning',
      '紧急': 'error',
    };
    return <Tag color={colorMap[priority] || 'default'}>{priority}</Tag>;
  };

  const columns = [
    {
      title: '公告编号',
      dataIndex: 'noticeId',
      key: 'noticeId',
      width: 120,
    },
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
      width: 250,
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
      render: (priority) => getPriorityTag(priority),
    },
    {
      title: '发布人',
      dataIndex: 'author',
      key: 'author',
      width: 100,
      render: (author) => author?.name || '-',
    },
    {
      title: '发布时间',
      dataIndex: 'publishDate',
      key: 'publishDate',
      width: 150,
      render: (date) => date ? dayjs(date).format('YYYY-MM-DD HH:mm') : '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => getStatusTag(status),
    },
    {
      title: '浏览量',
      dataIndex: 'views',
      key: 'views',
      width: 80,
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
          {isManager && record.status === '草稿' && (
            <Button
              type="link"
              icon={<SendOutlined />}
              onClick={() => handlePublish(record._id)}
              size="small"
            >
              发布
            </Button>
          )}
          {isAdmin && (
            <Popconfirm
              title="确定要删除该公告吗？"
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

  const noticeTypes = ['通知', '公告', '学术活动', '会议通知', '其他'];
  const noticeStatuses = ['草稿', '已发布', '已过期'];
  const priorities = ['普通', '重要', '紧急'];
  const targetAudiences = ['全体人员', '研发一部', '研发二部', '研发三部', '行政部', '财务部', '人力资源部', '市场部', '技术支持部'];

  const [selectedType, setSelectedType] = useState('通知');

  const handleTypeChange = (value) => {
    setSelectedType(value);
  };

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">公告管理</h2>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={() => loadNotices(1)}>
            刷新
          </Button>
          {isManager && (
            <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
              发布公告
            </Button>
          )}
        </Space>
      </div>

      <Card className="search-form" style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6}>
            <Search
              placeholder="搜索标题、编号"
              allowClear
              onSearch={handleSearch}
              enterButton={<SearchOutlined />}
            />
          </Col>
          <Col xs={24} sm={12} md={5}>
            <Select
              placeholder="选择类型"
              allowClear
              style={{ width: '100%' }}
              onChange={(value) => handleFilterChange('type', value)}
            >
              {noticeTypes.map(type => (
                <Option key={type} value={type}>{type}</Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={5}>
            <Select
              placeholder="选择状态"
              allowClear
              style={{ width: '100%' }}
              onChange={(value) => handleFilterChange('status', value)}
            >
              {noticeStatuses.map(status => (
                <Option key={status} value={status}>{status}</Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={5}>
            <Select
              placeholder="选择优先级"
              allowClear
              style={{ width: '100%' }}
              onChange={(value) => handleFilterChange('priority', value)}
            >
              {priorities.map(priority => (
                <Option key={priority} value={priority}>{priority}</Option>
              ))}
            </Select>
          </Col>
        </Row>
      </Card>

      <Card className="table-container">
        <Table
          columns={columns}
          dataSource={noticeList}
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
          scroll={{ x: 1400 }}
        />
      </Card>

      <Modal
        title={mode === 'create' ? '发布公告' : '编辑公告'}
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
          initialValues={{
            type: '通知',
            status: '草稿',
            priority: '普通',
            targetAudience: ['全体人员'],
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="noticeId"
                label="公告编号"
                rules={[{ required: true, message: '请输入公告编号' }]}
              >
                <Input placeholder="请输入公告编号" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="type"
                label="公告类型"
                rules={[{ required: true, message: '请选择公告类型' }]}
              >
                <Select placeholder="请选择公告类型" onChange={handleTypeChange}>
                  {noticeTypes.map(type => (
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
          <Form.Item
            name="content"
            label="内容"
            rules={[{ required: true, message: '请输入内容' }]}
          >
            <TextArea placeholder="请输入内容" rows={8} />
          </Form.Item>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="status"
                label="状态"
              >
                <Select placeholder="请选择状态">
                  {noticeStatuses.map(status => (
                    <Option key={status} value={status}>{status}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="priority"
                label="优先级"
              >
                <Select placeholder="请选择优先级">
                  {priorities.map(priority => (
                    <Option key={priority} value={priority}>{priority}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="expiryDate" label="过期日期">
                <DatePicker style={{ width: '100%' }} placeholder="请选择过期日期" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            name="targetAudience"
            label="目标受众"
          >
            <Select
              mode="multiple"
              placeholder="请选择目标受众"
              style={{ width: '100%' }}
            >
              {targetAudiences.map(audience => (
                <Option key={audience} value={audience}>{audience}</Option>
              ))}
            </Select>
          </Form.Item>

          {selectedType === '学术活动' && (
            <>
              <Divider>学术活动详情</Divider>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name={['academicActivityDetails', 'speaker']} label="演讲人">
                    <Input placeholder="请输入演讲人" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name={['academicActivityDetails', 'speakerTitle']} label="演讲人职称">
                    <Input placeholder="请输入演讲人职称" />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item name={['academicActivityDetails', 'organization']} label="所在单位">
                <Input placeholder="请输入所在单位" />
              </Form.Item>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name={['academicActivityDetails', 'activityDate']} label="活动日期">
                    <DatePicker style={{ width: '100%' }} placeholder="请选择活动日期" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name={['academicActivityDetails', 'activityTime']} label="活动时间">
                    <Input placeholder="请输入活动时间，如：14:00-16:00" />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name={['academicActivityDetails', 'location']} label="活动地点">
                    <Input placeholder="请输入活动地点" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name={['academicActivityDetails', 'maxParticipants']} label="最大参与人数">
                    <InputNumber style={{ width: '100%' }} placeholder="请输入最大参与人数" min={0} />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item
                name={['academicActivityDetails', 'registrationRequired']}
                label="是否需要报名"
                valuePropName="checked"
              >
                <Radio.Group>
                  <Radio value={true}>是</Radio>
                  <Radio value={false}>否</Radio>
                </Radio.Group>
              </Form.Item>
              <Form.Item name={['academicActivityDetails', 'registrationDeadline']} label="报名截止日期">
                <DatePicker style={{ width: '100%' }} placeholder="请选择报名截止日期" />
              </Form.Item>
            </>
          )}
        </Form>
      </Modal>

      <Modal
        title="公告详情"
        open={isDetailOpen}
        onCancel={() => setIsDetailOpen(false)}
        footer={null}
        width={800}
      >
        {currentNotice && (
          <div className="detail-drawer">
            <div style={{ marginBottom: 24, textAlign: 'center' }}>
              <Title level={3}>{currentNotice.title}</Title>
              <div style={{ color: '#666', marginTop: 16 }}>
                <Space size="middle">
                  <span>类型：{currentNotice.type}</span>
                  <span>优先级：{getPriorityTag(currentNotice.priority)}</span>
                  <span>状态：{getStatusTag(currentNotice.status)}</span>
                  <span>发布人：{currentNotice.author?.name || '-'}</span>
                  <span>浏览量：{currentNotice.views || 0}</span>
                </Space>
              </div>
              <Divider />
            </div>

            <div style={{ marginBottom: 24 }}>
              <Paragraph style={{ fontSize: 16, lineHeight: 2, whiteSpace: 'pre-wrap' }}>
                {currentNotice.content}
              </Paragraph>
            </div>

            {currentNotice.academicActivityDetails && (
              <>
                <Divider />
                <div style={{ marginBottom: 24 }}>
                  <h3 style={{ marginBottom: 16, color: '#1890ff' }}>学术活动详情</h3>
                  <Row gutter={16}>
                    <Col span={12}>
                      <p><strong>演讲人：</strong>{currentNotice.academicActivityDetails.speaker || '-'}</p>
                    </Col>
                    <Col span={12}>
                      <p><strong>职称：</strong>{currentNotice.academicActivityDetails.speakerTitle || '-'}</p>
                    </Col>
                  </Row>
                  <p><strong>所在单位：</strong>{currentNotice.academicActivityDetails.organization || '-'}</p>
                  <Row gutter={16}>
                    <Col span={12}>
                      <p><strong>活动日期：</strong>{currentNotice.academicActivityDetails.activityDate ? dayjs(currentNotice.academicActivityDetails.activityDate).format('YYYY-MM-DD') : '-'}</p>
                    </Col>
                    <Col span={12}>
                      <p><strong>活动时间：</strong>{currentNotice.academicActivityDetails.activityTime || '-'}</p>
                    </Col>
                  </Row>
                  <p><strong>活动地点：</strong>{currentNotice.academicActivityDetails.location || '-'}</p>
                  {currentNotice.academicActivityDetails.registrationRequired && (
                    <p><strong>报名截止：</strong>{currentNotice.academicActivityDetails.registrationDeadline ? dayjs(currentNotice.academicActivityDetails.registrationDeadline).format('YYYY-MM-DD') : '-'}</p>
                  )}
                </div>
              </>
            )}

            <Divider />
            <div style={{ color: '#999', fontSize: 12 }}>
              <Row gutter={16}>
                <Col span={8}>
                  <p>发布时间：{currentNotice.publishDate ? dayjs(currentNotice.publishDate).format('YYYY-MM-DD HH:mm') : '-'}</p>
                </Col>
                <Col span={8}>
                  <p>过期时间：{currentNotice.expiryDate ? dayjs(currentNotice.expiryDate).format('YYYY-MM-DD') : '-'}</p>
                </Col>
                <Col span={8}>
                  <p>目标受众：{currentNotice.targetAudience?.join('、') || '全体人员'}</p>
                </Col>
              </Row>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default NoticePage;