import React, { useEffect } from 'react';
import { Layout } from 'antd';
import { Outlet } from 'react-router-dom';
import { useAppDispatch } from '../../hooks/redux';
import { getCurrentUser } from '../../store/slices/userSlice';
import Header from './Header';

const { Content } = Layout;

const MainLayout: React.FC = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    // Get current user on app initialization
    dispatch(getCurrentUser()).catch(() => {
      // Silently handle error when backend is not available
      console.log('Failed to get current user');
    });
  }, [dispatch]);

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header />
      <Content style={{ padding: '24px', background: '#f5f5f5' }}>
        <div style={{
          background: '#fff',
          padding: '24px',
          borderRadius: '8px',
          minHeight: 'calc(100vh - 112px)'
        }}>
          <Outlet />
        </div>
      </Content>
    </Layout>
  );
};

export default MainLayout;
