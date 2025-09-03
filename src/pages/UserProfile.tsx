import React from 'react';
import { useAppSelector } from '../store/hooks';
import Navigation from '../components/Navigation';

const UserProfile: React.FC = () => {
  const { user } = useAppSelector((state) => state.user);

  return (
    <div>
      <Navigation />
      <div style={{ padding: 24 }}>
        <div style={{ marginBottom: 24 }}>
          <h1>个人资料</h1>
          <p>欢迎，{user?.username}！您当前是普通用户身份。</p>
        </div>
        
        <div style={{ 
          padding: 24, 
          background: '#f5f5f5', 
          borderRadius: 8,
          border: '1px solid #d9d9d9'
        }}>
          <h2>用户信息</h2>
          <div style={{ marginBottom: 16 }}>
            <strong>用户ID：</strong> {user?.id}
          </div>
          <div style={{ marginBottom: 16 }}>
            <strong>用户名：</strong> {user?.username}
          </div>
          <div style={{ marginBottom: 16 }}>
            <strong>角色：</strong> {user?.role === 'admin' ? '管理员' : '普通用户'}
          </div>
          
          <h3>用户功能</h3>
          <ul>
            <li>查看个人信息</li>
            <li>修改密码</li>
            <li>查看健康数据</li>
            <li>预约服务</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
