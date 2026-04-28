import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Spin, message, Descriptions, Divider, Tag, Typography, Space } from 'antd';
import { ArrowLeftOutlined, EyeOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNoticeById, selectCurrentNotice, selectNoticeLoading, clearCurrentNotice } from '../../features/notices/noticeSlice';
import dayjs from 'dayjs';

const { Title, Paragraph } = Typography;

const NoticeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const notice = useSelector(selectCurrentNotice);
  const loading = useSelector(selectNoticeLoading);

  useEffect(() => {
    if (id) {
      dispatch(fetchNoticeById(id));
    }

    return () => {
      dispatch(clearCurrentNotice());
    };
  }, [dispatch, id]);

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

  const handleBack = () => {
    navigate(-1);
  };

  if (loading && !notice) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!notice) {
    return (
      <div>
        <Button icon={<ArrowLeftOutlined />} onClick={handleBack} style={{ marginBottom: 16 }}>
          返回
        </Button>
        <Card>
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <p>公告不存在或已被删除</p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <Button icon={<ArrowLeftOutlined />} onClick={handleBack} style={{ marginBottom: 16 }}>
        返回列表
      </Button>

      <Card>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Title level={2}>{notice.title}</Title>
          <div style={{ marginTop: 16, color: '#666' }}>
            <Space size="middle" wrap>
              <span>类型：<Tag>{notice.type}</Tag></span>
              <span>优先级：{getPriorityTag(notice.priority)}</span>
              <span>状态：{getStatusTag(notice.status)}</span>
            </Space>
          </div>
          <div style={{ marginTop: 12, color: '#999' }}>
            <Space size="middle" wrap>
              <span>发布人：{notice.author?.name || '-'}</span>
              <span>发布时间：{notice.publishDate ? dayjs(notice.publishDate).format('YYYY-MM-DD HH:mm') : '-'}</span>
              <span><EyeOutlined /> {notice.views || 0} 次浏览</span>
            </Space>
          </div>
        </div>

        <Divider />

        <div style={{ marginBottom: 32 }}>
          <Paragraph style={{ fontSize: 16, lineHeight: 2, whiteSpace: 'pre-wrap' }}>
            {notice.content}
          </Paragraph>
        </div>

        {notice.academicActivityDetails && (
          <>
            <Divider orientation="left">学术活动详情</Divider>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="演讲人">{notice.academicActivityDetails.speaker || '-'}</Descriptions.Item>
              <Descriptions.Item label="职称">{notice.academicActivityDetails.speakerTitle || '-'}</Descriptions.Item>
              <Descriptions.Item label="所在单位">{notice.academicActivityDetails.organization || '-'}</Descriptions.Item>
              <Descriptions.Item label="活动地点">{notice.academicActivityDetails.location || '-'}</Descriptions.Item>
              <Descriptions.Item label="活动日期">{notice.academicActivityDetails.activityDate ? dayjs(notice.academicActivityDetails.activityDate).format('YYYY-MM-DD') : '-'}</Descriptions.Item>
              <Descriptions.Item label="活动时间">{notice.academicActivityDetails.activityTime || '-'}</Descriptions.Item>
              {notice.academicActivityDetails.registrationRequired && (
                <>
                  <Descriptions.Item label="报名截止">{notice.academicActivityDetails.registrationDeadline ? dayjs(notice.academicActivityDetails.registrationDeadline).format('YYYY-MM-DD') : '-'}</Descriptions.Item>
                  <Descriptions.Item label="最大参与人数">{notice.academicActivityDetails.maxParticipants || '无限制'}</Descriptions.Item>
                </>
              )}
            </Descriptions>
          </>
        )}

        <Divider />

        <Descriptions bordered column={3} size="small">
          <Descriptions.Item label="公告编号">{notice.noticeId}</Descriptions.Item>
          <Descriptions.Item label="过期时间">{notice.expiryDate ? dayjs(notice.expiryDate).format('YYYY-MM-DD') : '无'}</Descriptions.Item>
          <Descriptions.Item label="目标受众">{notice.targetAudience?.join('、') || '全体人员'}</Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  );
};

export default NoticeDetail;