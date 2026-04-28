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
  Descriptions,
  List,
  Tabs,
  Radio,
  Badge,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, SearchOutlined, ReloadOutlined, ToolOutlined, CarOutlined, CheckOutlined, WarningOutlined, FileTextOutlined, CloseOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchEquipment,
  createEquipment,
  updateEquipment,
  borrowEquipment,
  returnEquipment,
  addMaintenance,
  scrapEquipment,
  deleteEquipment,
  applyScrapEquipment,
  approveScrapEquipment,
  fetchPendingScrapApplications,
  selectEquipmentList,
  selectEquipmentPagination,
  selectEquipmentLoading,
  selectCurrentUser,
  selectPendingScrapApplications,
  selectPendingScrapPagination,
} from '../../features/equipment/equipmentSlice';
import { fetchPersonnel, selectPersonnelList } from '../../features/personnel/personnelSlice';
import dayjs from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;
const { Search } = Input;
const { TabPane } = Tabs;

const EquipmentPage = () => {
  const dispatch = useDispatch();
  const equipmentList = useSelector(selectEquipmentList);
  const pagination = useSelector(selectEquipmentPagination);
  const loading = useSelector(selectEquipmentLoading);
  const personnelList = useSelector(selectPersonnelList);
  const currentUser = useSelector(selectCurrentUser);
  const pendingScrapApplications = useSelector(selectPendingScrapApplications);
  const pendingScrapPagination = useSelector(selectPendingScrapPagination);

  const [activeTab, setActiveTab] = useState('equipment');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBorrowModalOpen, setIsBorrowModalOpen] = useState(false);
  const [isMaintenanceModalOpen, setIsMaintenanceModalOpen] = useState(false);
  const [isScrapModalOpen, setIsScrapModalOpen] = useState(false);
  const [isApplyScrapModalOpen, setIsApplyScrapModalOpen] = useState(false);
  const [isApproveScrapModalOpen, setIsApproveScrapModalOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [currentEquipment, setCurrentEquipment] = useState(null);
  const [mode, setMode] = useState('create');
  const [form] = Form.useForm();
  const [borrowForm] = Form.useForm();
  const [maintenanceForm] = Form.useForm();
  const [scrapForm] = Form.useForm();
  const [applyScrapForm] = Form.useForm();
  const [approveScrapForm] = Form.useForm();
  const [searchParams, setSearchParams] = useState({
    search: '',
    type: '',
    status: '',
    department: '',
  });

  const isAdmin = currentUser?.role === 'admin';
  const isManager = currentUser?.role === 'manager' || isAdmin;

  useEffect(() => {
    loadEquipment(1);
    dispatch(fetchPersonnel({ page: 1, limit: 100 }));
  }, [dispatch]);

  useEffect(() => {
    loadEquipment(1);
  }, [searchParams]);

  const loadEquipment = (page = 1) => {
    dispatch(fetchEquipment({
      page,
      limit: 10,
      ...searchParams,
    }));
  };

  const handleTableChange = (pagination) => {
    loadEquipment(pagination.current);
  };

  const handleSearch = (value) => {
    setSearchParams(prev => ({ ...prev, search: value }));
  };

  const handleFilterChange = (key, value) => {
    setSearchParams(prev => ({ ...prev, [key]: value || '' }));
  };

  const handleCreate = () => {
    setMode('create');
    setCurrentEquipment(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setMode('edit');
    setCurrentEquipment(record);
    form.setFieldsValue({
      ...record,
      purchaseDate: record.purchaseDate ? dayjs(record.purchaseDate) : null,
      warrantyPeriod: record.warrantyPeriod ? dayjs(record.warrantyPeriod) : null,
      lastMaintenanceDate: record.lastMaintenanceDate ? dayjs(record.lastMaintenanceDate) : null,
      nextMaintenanceDate: record.nextMaintenanceDate ? dayjs(record.nextMaintenanceDate) : null,
    });
    setIsModalOpen(true);
  };

  const handleDetail = (record) => {
    setCurrentEquipment(record);
    setIsDetailOpen(true);
  };

  const handleBorrow = (record) => {
    setCurrentEquipment(record);
    borrowForm.resetFields();
    setIsBorrowModalOpen(true);
  };

  const handleReturn = (record) => {
    dispatch(returnEquipment({ id: record._id, data: {} }))
      .unwrap()
      .then(() => {
        message.success('归还成功');
      })
      .catch((error) => {
        message.error(error || '归还失败');
      });
  };

  const handleMaintenance = (record) => {
    setCurrentEquipment(record);
    maintenanceForm.resetFields();
    setIsMaintenanceModalOpen(true);
  };

  const handleScrap = (record) => {
    setCurrentEquipment(record);
    scrapForm.resetFields();
    setIsScrapModalOpen(true);
  };

  const handleApplyScrap = (record) => {
    setCurrentEquipment(record);
    applyScrapForm.resetFields();
    setIsApplyScrapModalOpen(true);
  };

  const handleApproveScrap = (record) => {
    setCurrentEquipment(record);
    approveScrapForm.resetFields();
    setIsApproveScrapModalOpen(true);
  };

  const loadPendingScrapApplications = (page = 1) => {
    dispatch(fetchPendingScrapApplications({
      page,
      limit: 10,
    }));
  };

  const handleTabChange = (key) => {
    setActiveTab(key);
    if (key === 'scrap-approval') {
      loadPendingScrapApplications(1);
    }
  };

  const handleDelete = (id) => {
    dispatch(deleteEquipment(id))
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
        purchaseDate: values.purchaseDate?.toISOString(),
        warrantyPeriod: values.warrantyPeriod?.toISOString(),
        lastMaintenanceDate: values.lastMaintenanceDate?.toISOString(),
        nextMaintenanceDate: values.nextMaintenanceDate?.toISOString(),
      };

      if (mode === 'create') {
        await dispatch(createEquipment(submitData)).unwrap();
        message.success('登记成功');
      } else {
        await dispatch(updateEquipment({ id: currentEquipment._id, data: submitData })).unwrap();
        message.success('更新成功');
      }

      setIsModalOpen(false);
    } catch (error) {
      message.error(error || '操作失败');
    }
  };

  const handleBorrowSubmit = async () => {
    try {
      const values = await borrowForm.validateFields();
      
      await dispatch(borrowEquipment({
        id: currentEquipment._id,
        data: {
          ...values,
          expectedReturnDate: values.expectedReturnDate?.toISOString(),
        },
      })).unwrap();
      
      message.success('借用成功');
      setIsBorrowModalOpen(false);
    } catch (error) {
      message.error(error || '借用失败');
    }
  };

  const handleMaintenanceSubmit = async () => {
    try {
      const values = await maintenanceForm.validateFields();
      
      await dispatch(addMaintenance({
        id: currentEquipment._id,
        data: {
          ...values,
          date: values.date?.toISOString(),
        },
      })).unwrap();
      
      message.success('维护记录添加成功');
      setIsMaintenanceModalOpen(false);
    } catch (error) {
      message.error(error || '操作失败');
    }
  };

  const handleScrapSubmit = async () => {
    try {
      const values = await scrapForm.validateFields();
      
      await dispatch(scrapEquipment({
        id: currentEquipment._id,
        data: values,
      })).unwrap();
      
      message.success('设备报废成功');
      setIsScrapModalOpen(false);
    } catch (error) {
      message.error(error || '报废失败');
    }
  };

  const handleApplyScrapSubmit = async () => {
    try {
      const values = await applyScrapForm.validateFields();
      
      await dispatch(applyScrapEquipment({
        id: currentEquipment._id,
        data: values,
      })).unwrap();
      
      message.success('报废申请提交成功');
      setIsApplyScrapModalOpen(false);
    } catch (error) {
      message.error(error || '提交失败');
    }
  };

  const handleApproveScrapSubmit = async () => {
    try {
      const values = await approveScrapForm.validateFields();
      
      await dispatch(approveScrapEquipment({
        id: currentEquipment._id,
        data: values,
      })).unwrap();
      
      message.success(values.status === '已通过' ? '报废申请已通过，设备已报废' : '报废申请已驳回');
      setIsApproveScrapModalOpen(false);
      if (activeTab === 'scrap-approval') {
        loadPendingScrapApplications(1);
      }
    } catch (error) {
      message.error(error || '审批失败');
    }
  };

  const getStatusTag = (status) => {
    const colorMap = {
      '可用': 'success',
      '借用中': 'warning',
      '维护中': 'processing',
      '维修中': 'processing',
      '待报废': 'warning',
      '已报废': 'default',
    };
    return <Tag color={colorMap[status] || 'default'}>{status}</Tag>;
  };

  const columns = [
    {
      title: '设备编号',
      dataIndex: 'equipmentId',
      key: 'equipmentId',
      width: 120,
    },
    {
      title: '设备名称',
      dataIndex: 'name',
      key: 'name',
      width: 150,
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
      title: '型号',
      dataIndex: 'model',
      key: 'model',
      width: 100,
    },
    {
      title: '品牌',
      dataIndex: 'brand',
      key: 'brand',
      width: 100,
    },
    {
      title: '存放地点',
      dataIndex: 'location',
      key: 'location',
      width: 120,
    },
    {
      title: '部门',
      dataIndex: 'department',
      key: 'department',
      width: 100,
    },
    {
      title: '购买价格',
      dataIndex: 'purchasePrice',
      key: 'purchasePrice',
      width: 120,
      render: (price) => `¥${price?.toLocaleString() || 0}`,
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
      width: 280,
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
          {record.status === '可用' && (
            <Button
              type="link"
              icon={<CarOutlined />}
              onClick={() => handleBorrow(record)}
              size="small"
            >
              借用
            </Button>
          )}
          {record.status === '借用中' && (
            <Button
              type="link"
              icon={<CheckOutlined />}
              onClick={() => handleReturn(record)}
              size="small"
            >
              归还
            </Button>
          )}
          {isManager && record.status !== '已报废' && (
            <Button
              type="link"
              icon={<ToolOutlined />}
              onClick={() => handleMaintenance(record)}
              size="small"
            >
              维护
            </Button>
          )}
          {record.status !== '已报废' && record.status !== '借用中' && !record.scrapApplication && (
            <Button
              type="link"
              icon={<FileTextOutlined />}
              onClick={() => handleApplyScrap(record)}
              size="small"
            >
              申请报废
            </Button>
          )}
          {isAdmin && record.status !== '已报废' && (
            <Popconfirm
              title="确定要直接报废该设备吗？"
              onConfirm={() => handleScrap(record)}
              okText="确定"
              cancelText="取消"
            >
              <Button type="link" danger icon={<WarningOutlined />} size="small">
                直接报废
              </Button>
            </Popconfirm>
          )}
          {isAdmin && (
            <Popconfirm
              title="确定要删除该设备吗？"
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

  const scrapApprovalColumns = [
    {
      title: '设备编号',
      dataIndex: 'equipmentId',
      key: 'equipmentId',
      width: 120,
    },
    {
      title: '设备名称',
      dataIndex: 'name',
      key: 'name',
      width: 150,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (type) => <Tag>{type}</Tag>,
    },
    {
      title: '购买价格',
      dataIndex: 'purchasePrice',
      key: 'purchasePrice',
      width: 120,
      render: (price) => `¥${price?.toLocaleString() || 0}`,
    },
    {
      title: '申请人',
      key: 'applicant',
      width: 120,
      render: (_, record) => record.scrapApplication?.applicant?.name || '-',
    },
    {
      title: '申请日期',
      key: 'applicationDate',
      width: 120,
      render: (_, record) => record.scrapApplication?.applicationDate 
        ? dayjs(record.scrapApplication.applicationDate).format('YYYY-MM-DD') 
        : '-',
    },
    {
      title: '申请状态',
      key: 'applicationStatus',
      width: 100,
      render: (_, record) => (
        <Badge status="warning" text={record.scrapApplication?.status || '待审批'} />
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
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
          <Button
            type="link"
            icon={<CheckOutlined />}
            onClick={() => handleApproveScrap(record)}
            size="small"
            type="primary"
          >
            审批
          </Button>
        </Space>
      ),
    },
  ];

  const equipmentTypes = ['科研设备', '办公设备', '实验室设备', '测量仪器', '其他'];
  const equipmentStatuses = ['可用', '借用中', '维护中', '维修中', '待报废', '已报废'];
  const departments = ['研发一部', '研发二部', '研发三部', '行政部', '财务部', '人力资源部', '市场部', '技术支持部'];
  const maintenanceTypes = ['日常维护', '故障维修', '定期检查'];
  const maintenanceResults = ['正常', '需继续观察', '待维修'];

  const renderEquipmentList = () => (
    <>
      <Card className="search-form" style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6}>
            <Search
              placeholder="搜索设备名称、编号、型号"
              allowClear
              onSearch={handleSearch}
              enterButton={<SearchOutlined />}
            />
          </Col>
          <Col xs={24} sm={12} md={5}>
            <Select
              placeholder="选择设备类型"
              allowClear
              style={{ width: '100%' }}
              onChange={(value) => handleFilterChange('type', value)}
            >
              {equipmentTypes.map(type => (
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
              {equipmentStatuses.map(status => (
                <Option key={status} value={status}>{status}</Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={5}>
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
        </Row>
      </Card>

      <Card className="table-container">
        <Table
          columns={columns}
          dataSource={equipmentList}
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
          scroll={{ x: 1600 }}
        />
      </Card>
    </>
  );

  const renderScrapApprovalList = () => (
    <Card className="table-container">
      <div style={{ marginBottom: 16 }}>
        <Button icon={<ReloadOutlined />} onClick={() => loadPendingScrapApplications(1)}>
          刷新
        </Button>
      </div>
      <Table
        columns={scrapApprovalColumns}
        dataSource={pendingScrapApplications}
        rowKey="_id"
        loading={loading}
        pagination={{
          current: pendingScrapPagination.page,
          pageSize: pendingScrapPagination.limit,
          total: pendingScrapPagination.total,
          showSizeChanger: false,
          showTotal: (total) => `共 ${total} 条待审批`,
        }}
        onChange={(pagination) => loadPendingScrapApplications(pagination.current)}
        scroll={{ x: 1100 }}
      />
    </Card>
  );

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">设备管理</h2>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={() => {
            if (activeTab === 'equipment') {
              loadEquipment(1);
            } else {
              loadPendingScrapApplications(1);
            }
          }}>
            刷新
          </Button>
          {isManager && activeTab === 'equipment' && (
            <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
              登记设备
            </Button>
          )}
        </Space>
      </div>

      <Tabs activeKey={activeTab} onChange={handleTabChange}>
        <TabPane tab="设备列表" key="equipment">
          {renderEquipmentList()}
        </TabPane>
        {isManager && (
          <TabPane 
            tab={
              <span>
                报废审批
                {pendingScrapPagination.total > 0 && (
                  <Badge 
                    count={pendingScrapPagination.total} 
                    style={{ marginLeft: 8 }} 
                  />
                )}
              </span>
            } 
            key="scrap-approval"
          >
            {renderScrapApprovalList()}
          </TabPane>
        )}
      </Tabs>

      <Modal
        title={mode === 'create' ? '登记设备' : '编辑设备'}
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
          initialValues={{ status: '可用' }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="equipmentId"
                label="设备编号"
                rules={[{ required: true, message: '请输入设备编号' }]}
              >
                <Input placeholder="请输入设备编号" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="name"
                label="设备名称"
                rules={[{ required: true, message: '请输入设备名称' }]}
              >
                <Input placeholder="请输入设备名称" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="type"
                label="设备类型"
                rules={[{ required: true, message: '请选择设备类型' }]}
              >
                <Select placeholder="请选择设备类型">
                  {equipmentTypes.map(type => (
                    <Option key={type} value={type}>{type}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="model" label="型号">
                <Input placeholder="请输入型号" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="brand" label="品牌">
                <Input placeholder="请输入品牌" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="purchaseDate"
                label="购买日期"
                rules={[{ required: true, message: '请选择购买日期' }]}
              >
                <DatePicker style={{ width: '100%' }} placeholder="请选择购买日期" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="purchasePrice"
                label="购买价格（元）"
                rules={[{ required: true, message: '请输入购买价格' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="请输入购买价格"
                  min={0}
                  precision={2}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="supplier" label="供应商">
                <Input placeholder="请输入供应商" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="warrantyPeriod" label="保修期至">
                <DatePicker style={{ width: '100%' }} placeholder="请选择保修期" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="location"
                label="存放地点"
                rules={[{ required: true, message: '请输入存放地点' }]}
              >
                <Input placeholder="请输入存放地点" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="department"
                label="所属部门"
                rules={[{ required: true, message: '请选择部门' }]}
              >
                <Select placeholder="请选择部门">
                  {departments.map(dept => (
                    <Option key={dept} value={dept}>{dept}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="manager" label="设备管理员">
                <Select placeholder="请选择设备管理员" allowClear showSearch optionFilterProp="children">
                  {personnelList.map(p => (
                    <Option key={p._id} value={p._id}>{p.name} - {p.department}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="status"
                label="状态"
              >
                <Select placeholder="请选择状态">
                  {equipmentStatuses.map(status => (
                    <Option key={status} value={status}>{status}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="lastMaintenanceDate" label="上次维护日期">
                <DatePicker style={{ width: '100%' }} placeholder="请选择上次维护日期" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="nextMaintenanceDate" label="下次维护日期">
                <DatePicker style={{ width: '100%' }} placeholder="请选择下次维护日期" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="specifications" label="规格参数">
            <TextArea placeholder="请输入规格参数" rows={3} />
          </Form.Item>
          <Form.Item name="description" label="设备描述">
            <TextArea placeholder="请输入设备描述" rows={4} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="借用设备"
        open={isBorrowModalOpen}
        onOk={handleBorrowSubmit}
        onCancel={() => setIsBorrowModalOpen(false)}
        width={500}
        okText="确定"
        cancelText="取消"
      >
        <Form
          form={borrowForm}
          layout="vertical"
        >
          <Form.Item
            name="borrower"
            label="借用人"
            rules={[{ required: true, message: '请选择借用人' }]}
          >
            <Select placeholder="请选择借用人" showSearch optionFilterProp="children">
              {personnelList.map(p => (
                <Option key={p._id} value={p._id}>{p.name} - {p.department}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="expectedReturnDate"
            label="预计归还日期"
            rules={[{ required: true, message: '请选择预计归还日期' }]}
          >
            <DatePicker style={{ width: '100%' }} placeholder="请选择预计归还日期" disabledDate={(current) => current && current < dayjs().startOf('day')} />
          </Form.Item>
          <Form.Item
            name="purpose"
            label="借用用途"
            rules={[{ required: true, message: '请输入借用用途' }]}
          >
            <TextArea placeholder="请输入借用用途" rows={3} />
          </Form.Item>
          <Form.Item name="conditionBefore" label="借用前状态">
            <TextArea placeholder="请描述设备借用前状态" rows={2} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="添加维护记录"
        open={isMaintenanceModalOpen}
        onOk={handleMaintenanceSubmit}
        onCancel={() => setIsMaintenanceModalOpen(false)}
        width={500}
        okText="确定"
        cancelText="取消"
      >
        <Form
          form={maintenanceForm}
          layout="vertical"
          initialValues={{ result: '正常' }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="date"
                label="维护日期"
                rules={[{ required: true, message: '请选择维护日期' }]}
              >
                <DatePicker style={{ width: '100%' }} placeholder="请选择维护日期" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="type"
                label="维护类型"
                rules={[{ required: true, message: '请选择维护类型' }]}
              >
                <Select placeholder="请选择维护类型">
                  {maintenanceTypes.map(type => (
                    <Option key={type} value={type}>{type}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            name="description"
            label="维护描述"
            rules={[{ required: true, message: '请输入维护描述' }]}
          >
            <TextArea placeholder="请输入维护描述" rows={4} />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="operator" label="维护人员">
                <Input placeholder="请输入维护人员" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="cost" label="维护费用">
                <InputNumber style={{ width: '100%' }} placeholder="维护费用" min={0} precision={2} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="result" label="维护结果">
            <Select placeholder="请选择维护结果">
              {maintenanceResults.map(result => (
                <Option key={result} value={result}>{result}</Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="设备报废"
        open={isScrapModalOpen}
        onOk={handleScrapSubmit}
        onCancel={() => setIsScrapModalOpen(false)}
        width={500}
        okText="确定"
        cancelText="取消"
      >
        <Form
          form={scrapForm}
          layout="vertical"
        >
          <Form.Item
            name="scrapReason"
            label="报废原因"
            rules={[{ required: true, message: '请输入报废原因' }]}
          >
            <TextArea placeholder="请输入报废原因" rows={4} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="申请报废"
        open={isApplyScrapModalOpen}
        onOk={handleApplyScrapSubmit}
        onCancel={() => setIsApplyScrapModalOpen(false)}
        width={500}
        okText="提交申请"
        cancelText="取消"
      >
        <Form
          form={applyScrapForm}
          layout="vertical"
        >
          <Form.Item
            name="reason"
            label="报废申请理由"
            rules={[{ required: true, message: '请输入报废申请理由' }]}
          >
            <TextArea placeholder="请详细描述报废申请理由" rows={4} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="审批报废申请"
        open={isApproveScrapModalOpen}
        onOk={handleApproveScrapSubmit}
        onCancel={() => setIsApproveScrapModalOpen(false)}
        width={500}
        okText="确定"
        cancelText="取消"
      >
        <Form
          form={approveScrapForm}
          layout="vertical"
          initialValues={{ status: '已通过' }}
        >
          <Form.Item
            name="status"
            label="审批结果"
            rules={[{ required: true, message: '请选择审批结果' }]}
          >
            <Radio.Group>
              <Radio.Button value="已通过" style={{ color: '#52c41a' }}>
                <CheckOutlined /> 通过
              </Radio.Button>
              <Radio.Button value="已驳回" style={{ color: '#ff4d4f' }}>
                <CloseOutlined /> 驳回
              </Radio.Button>
            </Radio.Group>
          </Form.Item>
          <Form.Item
            name="approvalComment"
            label="审批意见"
          >
            <TextArea placeholder="请输入审批意见（可选）" rows={4} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="设备详情"
        open={isDetailOpen}
        onCancel={() => setIsDetailOpen(false)}
        footer={null}
        width={800}
      >
        {currentEquipment && (
          <div className="detail-drawer">
            <div style={{ marginBottom: 24 }}>
              <h3 style={{ marginBottom: 16, color: '#1890ff' }}>基本信息</h3>
              <Descriptions bordered column={2} size="small">
                <Descriptions.Item label="设备编号">{currentEquipment.equipmentId}</Descriptions.Item>
                <Descriptions.Item label="设备名称">{currentEquipment.name}</Descriptions.Item>
                <Descriptions.Item label="类型">{currentEquipment.type}</Descriptions.Item>
                <Descriptions.Item label="型号">{currentEquipment.model || '-'}</Descriptions.Item>
                <Descriptions.Item label="品牌">{currentEquipment.brand || '-'}</Descriptions.Item>
                <Descriptions.Item label="序列号">{currentEquipment.serialNumber || '-'}</Descriptions.Item>
                <Descriptions.Item label="存放地点">{currentEquipment.location}</Descriptions.Item>
                <Descriptions.Item label="所属部门">{currentEquipment.department}</Descriptions.Item>
                <Descriptions.Item label="状态">{getStatusTag(currentEquipment.status)}</Descriptions.Item>
                <Descriptions.Item label="设备管理员">{currentEquipment.manager?.name || '-'}</Descriptions.Item>
              </Descriptions>
            </div>

            <Divider />

            <div style={{ marginBottom: 24 }}>
              <h3 style={{ marginBottom: 16, color: '#1890ff' }}>购买信息</h3>
              <Descriptions bordered column={2} size="small">
                <Descriptions.Item label="购买日期">{currentEquipment.purchaseDate ? dayjs(currentEquipment.purchaseDate).format('YYYY-MM-DD') : '-'}</Descriptions.Item>
                <Descriptions.Item label="购买价格">¥{currentEquipment.purchasePrice?.toLocaleString() || 0}</Descriptions.Item>
                <Descriptions.Item label="供应商">{currentEquipment.supplier || '-'}</Descriptions.Item>
                <Descriptions.Item label="保修期至">{currentEquipment.warrantyPeriod ? dayjs(currentEquipment.warrantyPeriod).format('YYYY-MM-DD') : '-'}</Descriptions.Item>
              </Descriptions>
            </div>

            {currentEquipment.maintenanceRecords?.length > 0 && (
              <>
                <Divider />
                <div style={{ marginBottom: 24 }}>
                  <h3 style={{ marginBottom: 16, color: '#1890ff' }}>维护记录</h3>
                  <List
                    size="small"
                    bordered
                    dataSource={currentEquipment.maintenanceRecords}
                    renderItem={(record) => (
                      <List.Item>
                        <List.Item.Meta
                          title={`${record.type} - ${dayjs(record.date).format('YYYY-MM-DD')}`}
                          description={
                            <div>
                              <p>描述：{record.description}</p>
                              <p>维护人员：{record.operator || '-'} | 费用：¥{record.cost || 0}</p>
                              <p>结果：<Tag>{record.result}</Tag></p>
                            </div>
                          }
                        />
                      </List.Item>
                    )}
                  />
                </div>
              </>
            )}

            {currentEquipment.borrowingRecords?.length > 0 && (
              <>
                <Divider />
                <div>
                  <h3 style={{ marginBottom: 16, color: '#1890ff' }}>借用记录</h3>
                  <List
                    size="small"
                    bordered
                    dataSource={currentEquipment.borrowingRecords}
                    renderItem={(record) => (
                      <List.Item>
                        <List.Item.Meta
                          title={`${dayjs(record.borrowDate).format('YYYY-MM-DD')} - ${getStatusTag(record.status)}`}
                          description={
                            <div>
                              <p>用途：{record.purpose}</p>
                              <p>预计归还：{dayjs(record.expectedReturnDate).format('YYYY-MM-DD')}</p>
                              {record.actualReturnDate && (
                                <p>实际归还：{dayjs(record.actualReturnDate).format('YYYY-MM-DD')}</p>
                              )}
                            </div>
                          }
                        />
                      </List.Item>
                    )}
                  />
                </div>
              </>
            )}

            {currentEquipment.scrapApplication && (
              <>
                <Divider />
                <div>
                  <h3 style={{ marginBottom: 16, color: '#1890ff' }}>报废申请信息</h3>
                  <Row gutter={16}>
                    <Col span={12}>
                      <p><strong>申请人：</strong>{currentEquipment.scrapApplication.applicant?.name || '-'}</p>
                    </Col>
                    <Col span={12}>
                      <p><strong>申请日期：</strong>{currentEquipment.scrapApplication.applicationDate ? dayjs(currentEquipment.scrapApplication.applicationDate).format('YYYY-MM-DD') : '-'}</p>
                    </Col>
                  </Row>
                  <p><strong>申请状态：</strong>{currentEquipment.scrapApplication.status}</p>
                  <p><strong>申请理由：</strong>{currentEquipment.scrapApplication.reason}</p>
                  {currentEquipment.scrapApplication.status !== '待审批' && (
                    <>
                      <Row gutter={16}>
                        <Col span={12}>
                          <p><strong>审批人：</strong>{currentEquipment.scrapApplication.approver?.name || '-'}</p>
                        </Col>
                        <Col span={12}>
                          <p><strong>审批日期：</strong>{currentEquipment.scrapApplication.approvalDate ? dayjs(currentEquipment.scrapApplication.approvalDate).format('YYYY-MM-DD') : '-'}</p>
                        </Col>
                      </Row>
                      {currentEquipment.scrapApplication.approvalComment && (
                        <p><strong>审批意见：</strong>{currentEquipment.scrapApplication.approvalComment}</p>
                      )}
                    </>
                  )}
                </div>
              </>
            )}

            {currentEquipment.scrapReason && (
              <>
                <Divider />
                <div>
                  <h3 style={{ marginBottom: 16, color: '#1890ff' }}>报废信息</h3>
                  <p><strong>报废原因：</strong>{currentEquipment.scrapReason}</p>
                  <p><strong>报废日期：</strong>{currentEquipment.scrapDate ? dayjs(currentEquipment.scrapDate).format('YYYY-MM-DD') : '-'}</p>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default EquipmentPage;