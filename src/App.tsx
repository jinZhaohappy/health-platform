import React from 'react';
import './App.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { store } from './store';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import UserProfile from './pages/UserProfile';
import Test401 from './pages/Test401';
import TestUserInfo from './pages/TestUserInfo';
import SimpleTest from './pages/SimpleTest';
import Debug from './pages/Debug';
import ProtectedRoute from './components/ProtectedRoute';

// 简化的重定向组件 - 直接重定向到登录页
const SmartRedirect: React.FC = () => {
  console.log('SmartRedirect - 直接重定向到登录页');
  return <Navigate to="/login" replace />;
};

function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <Toaster position="top-center" />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/simple-test" element={<SimpleTest />} />
          <Route path="/debug" element={<Debug />} />
          
          {/* 管理员路由 */}
          <Route 
            path="/admin/dashboard" 
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          
          {/* 用户路由 */}
          <Route 
            path="/user/profile" 
            element={
              <ProtectedRoute requiredRole="user">
                <UserProfile />
              </ProtectedRoute>
            } 
          />
          
          {/* 测试页面 */}
          <Route 
            path="/test-401" 
            element={
              <ProtectedRoute>
                <Test401 />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/test-user-info" 
            element={
              <ProtectedRoute>
                <TestUserInfo />
              </ProtectedRoute>
            } 
          />
          
          {/* 根路径智能重定向 */}
          <Route path="/" element={<SmartRedirect />} />
          
          {/* 其他路径重定向到根路径 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </Provider>
  );
}

export default App;
