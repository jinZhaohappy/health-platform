import React from 'react';
import axiosInstance from '../services/axios';
import { toast } from 'react-hot-toast';
import Navigation from '../components/Navigation';

const Test401: React.FC = () => {
  const test401Error = async () => {
    try {
      // 发送一个会返回 401 的请求
      await axiosInstance.get('/api/test-401');
    } catch (error) {
      console.log('401 错误测试:', error);
    }
  };

  const testValidRequest = async () => {
    try {
      // 发送一个正常的请求
      const response = await axiosInstance.get('/api/test-valid');
      toast.success('请求成功');
    } catch (error) {
      toast.error('请求失败');
    }
  };

  return (
    <div>
      <Navigation />
      <div style={{ padding: 24 }}>
        <h1>测试页面</h1>
        <p>这个页面用于测试 401 自动跳转功能</p>
        
        <div style={{ marginTop: 24 }}>
          <button
            onClick={test401Error}
            style={{
              padding: '12px 24px',
              background: '#ff4d4f',
              color: '#fff',
              border: 0,
              borderRadius: 4,
              cursor: 'pointer',
              marginRight: 16,
            }}
          >
            测试 401 错误（会跳转到登录页）
          </button>
          
          <button
            onClick={testValidRequest}
            style={{
              padding: '12px 24px',
              background: '#52c41a',
              color: '#fff',
              border: 0,
              borderRadius: 4,
              cursor: 'pointer',
            }}
          >
            测试正常请求
          </button>
        </div>
        
        <div style={{ marginTop: 24, padding: 16, background: '#f0f0f0', borderRadius: 4 }}>
          <h3>说明：</h3>
          <ul>
            <li>点击"测试 401 错误"按钮会发送一个请求，模拟后端返回 401 错误</li>
            <li>系统会自动清除用户状态并跳转到登录页</li>
            <li>点击"测试正常请求"按钮会发送一个正常请求</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Test401;
