import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, SearchOutlined, ReloadOutlined, TrophyOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchPersonnel,
  createPersonnel,
  updatePersonnel,
  deletePersonnel,
  selectPersonnelList,
  selectPersonnelPagination,
  selectPersonnelLoading,
  selectCurrentUser,
} from '../../features/personnel/personnelSlice';
import dayjs from 'dayjs';

const { Option } = Select;
const { Search } = Input;

const PersonnelPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const personnelList = useSelector(selectPersonnelList);
  const pagination = useSelector(selectPersonnelPagination);
  const loading = useSelector(selectPersonnelLoading);
  const currentUser = useSelector(selectCurrentUser);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [currentPersonnel, setCurrentPersonnel] = useState(null);
  const [mode, setMode] = useState('create');
  const [form] = Form.useForm();
  const [searchParams, setSearchParams] = useState({
    search: '',
    department: '',
    type: '',
    status: '',
  });

  const isAdmin = currentUser?.role === 'admin';
  const isManager = currentUser?.role === 'manager' || isAdmin;

  useEffect(() => {
    loadPersonnel(1);
  }, [searchParams]);

  const loadPersonnel = (page = 1) => {
    dispatch(fetchPersonnel({
      page,
      limit: 10,
      ...searchParams,
    }));
  };

  const handleTableChange = (pagination) => {
    loadPersonnel(pagination.current);
  };

  const handleSearch = (value) => {
    setSearchParams(prev => ({ ...prev, search: value }));
  };

  const handleFilterChange = (key, value) => {
    setSearchParams(prev => ({ ...prev, [key]: value || '' }));
  };

  const handleCreate = () => {
    setMode('create');
    setCurrentPersonnel(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setMode('edit');
    setCurrentPersonnel(record);
    form.setFieldsValue({
      ...record,
      birthDate: record.birthDate ? dayjs(record.birthDate) : null,
      joinDate: record.joinDate ? dayjs(record.joinDate) : null,
    });
    setIsModalOpen(true);
  };

  const handleDetail = (record) => {
    setCurrentPersonnel(record);
    setIsDetailOpen(true);
  };

  const handleViewProfile = (record) => {
    navigate(`/personnel/${record._id}/profile`);
  };

  const handleDelete = (id) => {
    dispatch(deletePersonnel(id))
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
        birthDate: values.birthDate?.toISOString(),
        joinDate: values.joinDate?.toISOString(),
      };

      if (mode === 'create') {
        await dispatch(createPersonnel(submitData)).unwrap();
        message.success('创建成功');
      } else {
        await dispatch(updatePersonnel({ id: currentPersonnel._id, data: submitData })).unwrap();
        message.success('更新成功');
      }

      setIsModalOpen(false);
    } catch (error) {
      message.error(error || '操作失败');
    }
  };

  const getStatusTag = (status) => {
    const colorMap = {
      '在职': 'success',
      '离职': 'default',
      '休假': 'warning',
    };
    return <Tag color={colorMap[status] || 'default'}>{status}</Tag>;
  };

  const columns = [
    {
      title: '员工号',
      dataIndex: 'employeeId',
      key: 'employeeId',
      width: 120,
    },
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      width: 100,
    },
    {
      title: '性别',
      dataIndex: 'gender',
      key: 'gender',
      width: 80,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (type) => <Tag>{type}</Tag>,
    },
    {
      title: '职称',
      dataIndex: 'title',
      key: 'title',
      width: 120,
    },
    {
      title: '部门',
      dataIndex: 'department',
      key: 'department',
      width: 120,
    },
    {
      title: '电话',
      dataIndex: 'phone',
      key: 'phone',
      width: 120,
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
          <Button
            type="link"
            icon={<TrophyOutlined />}
            onClick={() => handleViewProfile(record)}
            size="small"
            style={{ color: '#722ed1' }}
          >
            科研画像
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
              title="确定要删除该人员吗？"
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

  const departments = ['研发一部', '研发二部', '研发三部', '行政部', '财务部', '人力资源部', '市场部', '技术支持部'];
  const types = ['研究人员', '行政人员'];
  const statuses = ['在职', '离职', '休假'];
  const titles = [
    '研究员', '副研究员', '助理研究员', '实习研究员',
    '高级工程师', '工程师', '助理工程师',
    '高级行政', '行政主管', '行政助理'
  ];

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">人员管理</h2>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={() => loadPersonnel(1)}>
            刷新
          </Button>
          {isManager && (
            <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
              新增人员
            </Button>
          )}
        </Space>
      </div>

      <Card className="search-form" style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6}>
            <Search
              placeholder="搜索姓名、员工号、邮箱"
              allowClear
              onSearch={handleSearch}
              enterButton={<SearchOutlined />}
            />
          </Col>
          <Col xs={24} sm={12} md={4}>
            <Select
              placeholder="选择部门"
              allowClear
              style={{ width: '100%' }}
              onChange={(value) => handleFilterChange('department', value)}
            >
              {departments.map(dept => (
                <Option key={dept} value={dept}>{dept}</Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={4}>
            <Select
              placeholder="选择类型"
              allowClear
              style={{ width: '100%' }}
              onChange={(value) => handleFilterChange('type', value)}
            >
              {types.map(type => (
                <Option key={type} value={type}>{type}</Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={4}>
            <Select
              placeholder="选择状态"
              allowClear
              style={{ width: '100%' }}
              onChange={(value) => handleFilterChange('status', value)}
            >
              {statuses.map(status => (
                <Option key={status} value={status}>{status}</Option>
              ))}
            </Select>
          </Col>
        </Row>
      </Card>

      <Card className="table-container">
        <Table
          columns={columns}
          dataSource={personnelList}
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
        title={mode === 'create' ? '新增人员' : '编辑人员'}
        open={isModalOpen}
        onOk={handleSubmit}
        onCancel={() => setIsModalOpen(false)}
        width={700}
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
                name="employeeId"
                label="员工号"
                rules={[{ required: true, message: '请输入员工号' }]}
              >
                <Input placeholder="请输入员工号" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="name"
                label="姓名"
                rules={[{ required: true, message: '请输入姓名' }]}
              >
                <Input placeholder="请输入姓名" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="gender"
                label="性别"
                rules={[{ required: true, message: '请选择性别' }]}
              >
                <Select placeholder="请选择性别">
                  <Option value="男">男</Option>
                  <Option value="女">女</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="birthDate" label="出生日期">
                <DatePicker style={{ width: '100%' }} placeholder="请选择出生日期" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="type"
                label="人员类型"
                rules={[{ required: true, message: '请选择人员类型' }]}
              >
                <Select placeholder="请选择人员类型">
                  {types.map(type => (
                    <Option key={type} value={type}>{type}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="title"
                label="职称"
                rules={[{ required: true, message: '请选择职称' }]}
              >
                <Select placeholder="请选择职称">
                  {titles.map(title => (
                    <Option key={title} value={title}>{title}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="department"
                label="部门"
                rules={[{ required: true, message: '请选择部门' }]}
              >
                <Select placeholder="请选择部门">
                  {departments.map(dept => (
                    <Option key={dept} value={dept}>{dept}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="joinDate" label="入职日期">
                <DatePicker style={{ width: '100%' }} placeholder="请选择入职日期" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="phone"
                label="电话"
                rules={[{ required: true, message: '请输入电话' }]}
              >
                <Input placeholder="请输入电话" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="email"
                label="邮箱"
                rules={[
                  { required: true, message: '请输入邮箱' },
                  { type: 'email', message: '请输入正确的邮箱格式' }
                ]}
              >
                <Input placeholder="请输入邮箱" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="address" label="地址">
            <Input.TextArea placeholder="请输入地址" rows={3} />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select placeholder="请选择状态">
              {statuses.map(status => (
                <Option key={status} value={status}>{status}</Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="人员详情"
        open={isDetailOpen}
        onCancel={() => setIsDetailOpen(false)}
        footer={null}
        width={700}
      >
        {currentPersonnel && (
          <div className="detail-drawer">
            <div style={{ marginBottom: 24 }}>
              <h3 style={{ marginBottom: 16, color: '#1890ff' }}>基本信息</h3>
              <Row gutter={16}>
                <Col span={8}>
                  <p><strong>员工号：</strong>{currentPersonnel.employeeId}</p>
                </Col>
                <Col span={8}>
                  <p><strong>姓名：</strong>{currentPersonnel.name}</p>
                </Col>
                <Col span={8}>
                  <p><strong>性别：</strong>{currentPersonnel.gender}</p>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={8}>
                  <p><strong>类型：</strong>{currentPersonnel.type}</p>
                </Col>
                <Col span={8}>
                  <p><strong>职称：</strong>{currentPersonnel.title}</p>
                </Col>
                <Col span={8}>
                  <p><strong>部门：</strong>{currentPersonnel.department}</p>
                </Col>
              </Row>
            </div>
            <div style={{ marginBottom: 24 }}>
              <h3 style={{ marginBottom: 16, color: '#1890ff' }}>联系方式</h3>
              <Row gutter={16}>
                <Col span={12}>
                  <p><strong>电话：</strong>{currentPersonnel.phone}</p>
                </Col>
                <Col span={12}>
                  <p><strong>邮箱：</strong>{currentPersonnel.email}</p>
                </Col>
              </Row>
              <p><strong>地址：</strong>{currentPersonnel.address || '未填写'}</p>
            </div>
            <div>
              <h3 style={{ marginBottom: 16, color: '#1890ff' }}>其他信息</h3>
              <Row gutter={16}>
                <Col span={8}>
                  <p><strong>出生日期：</strong>{currentPersonnel.birthDate ? dayjs(currentPersonnel.birthDate).format('YYYY-MM-DD') : '未填写'}</p>
                </Col>
                <Col span={8}>
                  <p><strong>入职日期：</strong>{currentPersonnel.joinDate ? dayjs(currentPersonnel.joinDate).format('YYYY-MM-DD') : '未填写'}</p>
                </Col>
                <Col span={8}>
                  <p><strong>状态：</strong>{getStatusTag(currentPersonnel.status)}</p>
                </Col>
              </Row>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PersonnelPage;