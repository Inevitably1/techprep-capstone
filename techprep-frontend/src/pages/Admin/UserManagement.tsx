import React, { useState, useEffect } from 'react';
import { 
  Table, 
  Button, 
  Input, 
  Space, 
  Modal, 
  Form, 
  Select, 
  message,
  Popconfirm,
  Card
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { userApi } from '../../services/userApi';

const { Search } = Input;
const { Option } = Select;

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 15,
    total: 0,
  });
  const [searchParams, setSearchParams] = useState({
    id: '',
    userName: '',
    userRole: '',
  });
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form] = Form.useForm();

  // Load users data
  const loadUsers = async () => {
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

      const response = await userApi.getUserList(params);
      if (response.code === 0) {
        setUsers(response.data.records);
        setPagination(prev => ({
          ...prev,
          total: response.data.total,
        }));
      }
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [pagination.current, pagination.pageSize]);

  // Handle search
  const handleSearch = () => {
    setPagination(prev => ({ ...prev, current: 1 }));
    loadUsers();
  };

  // Handle table pagination change
  const handleTableChange = (newPagination: any) => {
    setPagination(prev => ({
      ...prev,
      current: newPagination.current,
      pageSize: newPagination.pageSize,
    }));
  };

  // Handle create/edit user
  const handleSaveUser = async (values: any) => {
    try {
      if (editingUser) {
        // Update user
        await userApi.updateUser({ ...values, id: editingUser.id });
        message.success('User updated successfully');
      } else {
        // Create user
        await userApi.addUser(values);
        message.success('User created successfully');
      }
      setModalVisible(false);
      setEditingUser(null);
      form.resetFields();
      loadUsers();
    } catch (error) {
      console.error('Failed to save user:', error);
    }
  };

  // Handle delete user
  const handleDeleteUser = async (userId: number) => {
    try {
      await userApi.deleteUser({ id: userId });
      message.success('User deleted successfully');
      loadUsers();
    } catch (error) {
      console.error('Failed to delete user:', error);
    }
  };

  // Open create modal
  const openCreateModal = () => {
    setEditingUser(null);
    form.resetFields();
    setModalVisible(true);
  };

  // Open edit modal
  const openEditModal = (user: any) => {
    setEditingUser(user);
    form.setFieldsValue({
      userAccount: user.userAccount,
      userName: user.userName,
      userProfile: user.userProfile,
      userRole: user.userRole,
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
      title: 'Account',
      dataIndex: 'userAccount',
      key: 'userAccount',
    },
    {
      title: 'Name',
      dataIndex: 'userName',
      key: 'userName',
      render: (text: string) => text || '-',
    },
    {
      title: 'Role',
      dataIndex: 'userRole',
      key: 'userRole',
      render: (role: string) => (
        <span style={{ 
          color: role === 'admin' ? '#f50' : role === 'ban' ? '#999' : '#1890ff' 
        }}>
          {role}
        </span>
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
            title="Are you sure to delete this user?"
            onConfirm={() => handleDeleteUser(record.id)}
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
          <h2>User Management</h2>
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
              placeholder="Search by Name"
              value={searchParams.userName}
              onChange={(e) => setSearchParams(prev => ({ ...prev, userName: e.target.value }))}
              style={{ width: 150 }}
            />
            <Select
              placeholder="Search by Role"
              value={searchParams.userRole || undefined}
              onChange={(value) => setSearchParams(prev => ({ ...prev, userRole: value || '' }))}
              style={{ width: 150 }}
              allowClear
            >
              <Option value="user">User</Option>
              <Option value="admin">Admin</Option>
              <Option value="ban">Banned</Option>
            </Select>
            <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
              Search
            </Button>
            <Button onClick={() => {
              setSearchParams({ id: '', userName: '', userRole: '' });
              setPagination(prev => ({ ...prev, current: 1 }));
              loadUsers();
            }}>
              Reset
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>
              Create User
            </Button>
          </Space>
        </div>

        {/* Table */}
        <Table
          columns={columns}
          dataSource={users}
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
        title={editingUser ? 'Edit User' : 'Create User'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingUser(null);
          form.resetFields();
        }}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSaveUser}
        >
          <Form.Item
            name="userAccount"
            label="Account"
            rules={[
              { required: true, message: 'Please input account!' },
              { min: 4, message: 'Account must be at least 4 characters!' }
            ]}
          >
            <Input placeholder="User account" />
          </Form.Item>

          {!editingUser && (
            <Form.Item
              name="userPassword"
              label="Password"
              rules={[
                { required: true, message: 'Please input password!' },
                { min: 8, message: 'Password must be at least 8 characters!' }
              ]}
            >
              <Input.Password placeholder="User password" />
            </Form.Item>
          )}

          <Form.Item
            name="userName"
            label="Name"
          >
            <Input placeholder="User name" />
          </Form.Item>

          <Form.Item
            name="userProfile"
            label="Profile"
          >
            <Input.TextArea placeholder="User profile" rows={3} />
          </Form.Item>

          <Form.Item
            name="userRole"
            label="Role"
            rules={[{ required: true, message: 'Please select role!' }]}
          >
            <Select placeholder="Select role">
              <Option value="user">User</Option>
              <Option value="admin">Admin</Option>
              <Option value="ban">Banned</Option>
            </Select>
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingUser ? 'Update' : 'Create'}
              </Button>
              <Button onClick={() => {
                setModalVisible(false);
                setEditingUser(null);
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

export default UserManagement;
