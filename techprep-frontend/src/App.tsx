import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { ConfigProvider } from 'antd';
import { store } from './store';
import MainLayout from './components/Layout/MainLayout';
import Home from './pages/Home';
import Login from './pages/User/Login';
import Register from './pages/User/Register';
import UserManagement from './pages/Admin/UserManagement';
import QuestionBankManagement from './pages/Admin/QuestionBankManagement';
import QuestionManagement from './pages/Admin/QuestionManagement';
import QuestionBankList from './pages/QuestionBank/QuestionBankList';
import QuestionBankDetail from './pages/QuestionBank/QuestionBankDetail';
import QuestionList from './pages/Question/QuestionList';
import QuestionDetail from './pages/Question/QuestionDetail';
import QuestionDetailWithBank from './pages/Question/QuestionDetailWithBank';
import ResumeAnalysis from './pages/AI/ResumeAnalysis';
import ChatBot from './pages/AI/ChatBot';

function App() {
  return (
    <Provider store={store}>
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: '#1890ff',
          },
        }}
      >
      <Router>
        <Routes>
          {/* Auth routes (no layout) */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Main routes (with layout) */}
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Home />} />
            <Route path="/questions" element={<QuestionList />} />
            <Route path="/question-banks" element={<QuestionBankList />} />
            <Route path="/question-bank/:id" element={<QuestionBankDetail />} />
            <Route path="/question/:id" element={<QuestionDetail />} />
            <Route path="/question-bank/:bankId/question/:questionId" element={<QuestionDetailWithBank />} />
            <Route path="/ai/resume-analysis" element={<ResumeAnalysis />} />
            <Route path="/ai/chatbot" element={<ChatBot />} />
            <Route path="/admin/users" element={<UserManagement />} />
            <Route path="/admin/question-banks" element={<QuestionBankManagement />} />
            <Route path="/admin/questions" element={<QuestionManagement />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
      </ConfigProvider>
    </Provider>
  );
}

export default App;
