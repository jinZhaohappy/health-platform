import React from 'react';
import { useAppSelector } from '../store/hooks';
import Navigation from '../components/Navigation';

const TestUserInfo: React.FC = () => {
  const { user, isAuthenticated, token } = useAppSelector((state) => state.user);

  // 从localStorage获取信息
  const localStorageUser = localStorage.getItem('user');
  const localStorageToken = localStorage.getItem('token');

  return (
    <div style={{ padding: 24 }}>
      <Navigation />
      <h2>用户信息测试页面</h2>
      
      <div style={{ 
        background: '#f5f5f5', 
        padding: 20, 
        borderRadius: 8, 
        marginBottom: 20 
      }}>
        <h3>Redux状态</h3>
        <pre style={{ background: '#fff', padding: 10, borderRadius: 4, overflow: 'auto' }}>
          {JSON.stringify({
            isAuthenticated,
            user,
            token: token ? '存在' : '不存在',
            username: user?.username,
            role: user?.role,
            id: user?.id
          }, null, 2)}
        </pre>
      </div>

      <div style={{ 
        background: '#f0f8ff', 
        padding: 20, 
        borderRadius: 8, 
        marginBottom: 20 
      }}>
        <h3>localStorage信息</h3>
        <pre style={{ background: '#fff', padding: 10, borderRadius: 4, overflow: 'auto' }}>
          {JSON.stringify({
            hasToken: !!localStorageToken,
            hasUser: !!localStorageUser,
            user: localStorageUser ? JSON.parse(localStorageUser) : null
          }, null, 2)}
        </pre>
      </div>

      <div style={{ 
        background: '#fff2e8', 
        padding: 20, 
        borderRadius: 8 
      }}>
        <h3>显示测试</h3>
        <p><strong>用户名显示:</strong> {user?.username || '未设置'}</p>
        <p><strong>角色显示:</strong> {user?.role || '未设置'}</p>
        <p><strong>ID显示:</strong> {user?.id || '未设置'}</p>
        <p><strong>认证状态:</strong> {isAuthenticated ? '已认证' : '未认证'}</p>
      </div>
    </div>
  );
};

export default TestUserInfo;
