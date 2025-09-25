import React, { useState, useEffect } from 'react';
import { 
  Table, 
  Button, 
  Input, 
  Space, 
  Modal, 
  Form, 
  message,
  Popconfirm,
  Card,
  Image
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { questionBankApi } from '../../services/questionBankApi';

const { TextArea } = Input;

const QuestionBankManagement: React.FC = () => {
  const [questionBanks, setQuestionBanks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 15,
    total: 0,
  });
  const [searchParams, setSearchParams] = useState({
    id: '',
    title: '',
  });
  const [modalVisible, setModalVisible] = useState(false);
  const [editingQuestionBank, setEditingQuestionBank] = useState(null);
  const [form] = Form.useForm();

  // Load question banks data
  const loadQuestionBanks = async () => {
    setLoading(true);
    try {
      const params = {
        current: pagination.current,
        pageSize: pagination.pageSize,
        ...searchParams,
      };
      
      // Remove empty search params
      Object.keys(params).forEach(key => {
        if (params[key] === '') {
          delete params[key];
        }
      });

      const response = await questionBankApi.getQuestionBankListForAdmin(params);
      if (response.code === 0) {
        setQuestionBanks(response.data.records);
        setPagination(prev => ({
          ...prev,
          total: response.data.total,
        }));
      }
    } catch (error) {
      console.error('Failed to load question banks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuestionBanks();
  }, [pagination.current, pagination.pageSize]);

  // Handle search
  const handleSearch = () => {
    setPagination(prev => ({ ...prev, current: 1 }));
    loadQuestionBanks();
  };

  // Handle table pagination change
  const handleTableChange = (newPagination: any) => {
    setPagination(prev => ({
      ...prev,
      current: newPagination.current,
      pageSize: newPagination.pageSize,
    }));
  };

  // Handle create/edit question bank
  const handleSaveQuestionBank = async (values: any) => {
    try {
      if (editingQuestionBank) {
        // Update question bank
        await questionBankApi.updateQuestionBank({ ...values, id: editingQuestionBank.id });
        message.success('Question bank updated successfully');
      } else {
        // Create question bank
        await questionBankApi.addQuestionBank(values);
        message.success('Question bank created successfully');
      }
      setModalVisible(false);
      setEditingQuestionBank(null);
      form.resetFields();
      loadQuestionBanks();
    } catch (error) {
      console.error('Failed to save question bank:', error);
    }
  };

  // Handle delete question bank
  const handleDeleteQuestionBank = async (questionBankId: number) => {
    try {
      await questionBankApi.deleteQuestionBank({ id: questionBankId });
      message.success('Question bank deleted successfully');
      loadQuestionBanks();
    } catch (error) {
      console.error('Failed to delete question bank:', error);
    }
  };

  // Open create modal
  const openCreateModal = () => {
    setEditingQuestionBank(null);
    form.resetFields();
    setModalVisible(true);
  };

  // Open edit modal
  const openEditModal = (questionBank: any) => {
    setEditingQuestionBank(questionBank);
    form.setFieldsValue({
      title: questionBank.title,
      description: questionBank.description,
      picture: questionBank.picture,
    });
    setModalVisible(true);
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: 'Picture',
      dataIndex: 'picture',
      key: 'picture',
      width: 100,
      render: (picture: string) => (
        picture ? (
          <Image
            src={picture}
            alt="Question Bank"
            width={60}
            height={40}
            style={{ objectFit: 'cover' }}
            fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6UAAABRWlDQ1BJQ0MgUHJvZmlsZQAAKJFjYGASSSwoyGFhYGDIzSspCnJ3UoiIjFJgf8LAwSDCIMogwMCcmFxc4BgQ4ANUwgCjUcG3awyMIPqyLsis7PPOq3QdDFcvjV3jOD1boQVTPQrgSkktTgbSf4A4LbmgqISBgTEFyFYuLykAsTuAbJEioKOA7DkgdjqEvQHEToKwj4DVhAQ5A9k3gGyB5IxEoBmML4BsnSQk8XQkNtReEOBxcfXxUQg1Mjc0dyHgXNJBSWpFCYh2zi+oLMpMzyhRcASGUqqCZ16yno6CkYGRAQMDKMwhqj/fAIcloxgHQqxAjIHBEugw5sUIsSQpBobtQPdLciLEVJYzMPBHMDBsayhILEqEO4DxG0txmrERhM29nYGBddr//5/DGRjYNRkY/l7////39v///y4Dmn+LgeHANwDrkl1AuO+pmgAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAwqADAAQAAAABAAAAwwAAAAD9b/HnAAAHlklEQVR4Ae3dP3Ik1RnG4W+FgYxN"
          />
        ) : (
          <div style={{ width: 60, height: 40, background: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            No Image
          </div>
        )
      ),
    },
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      render: (text: string) => (
        <div style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {text || '-'}
        </div>
      ),
    },
    {
      title: 'Create Time',
      dataIndex: 'createTime',
      key: 'createTime',
      render: (text: string) => new Date(text).toLocaleString(),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: any) => (
        <Space>
          <Button 
            type="link" 
            icon={<EditOutlined />} 
            onClick={() => openEditModal(record)}
          >
            Edit
          </Button>
          <Popconfirm
            title="Are you sure to delete this question bank?"
            onConfirm={() => handleDeleteQuestionBank(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card>
        <div style={{ marginBottom: 16 }}>
          <h2>Question Bank Management</h2>
        </div>
        
        {/* Search Section */}
        <div style={{ marginBottom: 16 }}>
          <Space wrap>
            <Input
              placeholder="Search by ID"
              value={searchParams.id}
              onChange={(e) => setSearchParams(prev => ({ ...prev, id: e.target.value }))}
              style={{ width: 150 }}
            />
            <Input
              placeholder="Search by Title"
              value={searchParams.title}
              onChange={(e) => setSearchParams(prev => ({ ...prev, title: e.target.value }))}
              style={{ width: 200 }}
            />
            <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
              Search
            </Button>
            <Button onClick={() => {
              setSearchParams({ id: '', title: '' });
              setPagination(prev => ({ ...prev, current: 1 }));
              loadQuestionBanks();
            }}>
              Reset
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>
              Create Question Bank
            </Button>
          </Space>
        </div>

        {/* Table */}
        <Table
          columns={columns}
          dataSource={questionBanks}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
          }}
          onChange={handleTableChange}
        />
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        title={editingQuestionBank ? 'Edit Question Bank' : 'Create Question Bank'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingQuestionBank(null);
          form.resetFields();
        }}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSaveQuestionBank}
        >
          <Form.Item
            name="title"
            label="Title"
            rules={[
              { required: true, message: 'Please input title!' },
              { max: 256, message: 'Title must be less than 256 characters!' }
            ]}
          >
            <Input placeholder="Question bank title" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
          >
            <TextArea placeholder="Question bank description" rows={4} />
          </Form.Item>

          <Form.Item
            name="picture"
            label="Picture URL"
          >
            <Input placeholder="Question bank picture URL" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingQuestionBank ? 'Update' : 'Create'}
              </Button>
              <Button onClick={() => {
                setModalVisible(false);
                setEditingQuestionBank(null);
                form.resetFields();
              }}>
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default QuestionBankManagement;
