import React from 'react';
import { Layout, Menu, Button, Space, Avatar, Dropdown, message } from 'antd';
import { HomeOutlined, BookOutlined, QuestionCircleOutlined, SettingOutlined, UserOutlined, LogoutOutlined, RobotOutlined, MessageOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../hooks/redux';
import { logoutUser } from '../../store/slices/userSlice';

const { Header: AntHeader } = Layout;

const Header: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { currentUser, isLoggedIn } = useAppSelector((state) => state.user);

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      message.success('Logout successful');
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const userMenuItems = [
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Logout',
      onClick: handleLogout,
    },
  ];

  const mainMenuItems = [
    {
      key: '/',
      icon: <HomeOutlined />,
      label: 'Home',
    },
    {
      key: '/questions',
      icon: <QuestionCircleOutlined />,
      label: 'Questions',
    },
    {
      key: '/question-banks',
      icon: <BookOutlined />,
      label: 'Question Banks',
    },
    {
      key: '/ai/resume-analysis',
      icon: <RobotOutlined />,
      label: 'AI Resume Analysis',
    },
    {
      key: '/ai/chatbot',
      icon: <MessageOutlined />,
      label: 'AI Chatbot',
    },
  ];

  // Add admin menu if user is admin
  if (isLoggedIn && currentUser && currentUser.userRole === 'admin') {
    mainMenuItems.push({
      key: '/admin',
      icon: <SettingOutlined />,
      label: 'Admin',
      children: [
        {
          key: '/admin/users',
          label: 'User Management',
        },
        {
          key: '/admin/question-banks',
          label: 'Question Bank Management',
        },
        {
          key: '/admin/questions',
          label: 'Question Management',
        },
      ],
    });
  }

  const handleMenuClick = (e: any) => {
    navigate(e.key);
  };

  const getSelectedKeys = () => {
    const path = location.pathname;
    if (path.startsWith('/admin')) {
      return [path];
    }
    if (path.startsWith('/ai')) {
      return [path];
    }
    return [path];
  };

  return (
    <AntHeader style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      background: '#fff',
      borderBottom: '1px solid #f0f0f0'
    }}>
      {/* Logo/Title */}
      <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
        <h1 style={{
          margin: 0,
          marginRight: 24,
          fontSize: '20px',
          fontWeight: 'bold',
          color: '#1890ff',
          whiteSpace: 'nowrap'
        }}>
          TechPrep
        </h1>

        {/* Main Navigation */}
        <Menu
          mode="horizontal"
          selectedKeys={getSelectedKeys()}
          items={mainMenuItems}
          onClick={handleMenuClick}
          style={{
            border: 'none',
            flex: 1,
            minWidth: 0
          }}
        />
      </div>

      {/* User Area */}
      <div style={{ flexShrink: 0, marginLeft: '16px' }}>
        {isLoggedIn && currentUser ? (
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <Space style={{ cursor: 'pointer' }}>
              <Avatar
                src={currentUser.userAvatar}
                icon={<UserOutlined />}
                size="small"
              />
              <span style={{ whiteSpace: 'nowrap' }}>
                {currentUser.userName || currentUser.userAccount || 'User'}
              </span>
            </Space>
          </Dropdown>
        ) : (
          <Space>
            <Button type="text" onClick={() => navigate('/login')}>
              Login
            </Button>
            <Button type="primary" onClick={() => navigate('/register')}>
              Register
            </Button>
          </Space>
        )}
      </div>
    </AntHeader>
  );
};

export default Header;
