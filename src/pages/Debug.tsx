import React from 'react';
import { useAppSelector } from '../store/hooks';
import { clearLocalStorage, getLocalStorageInfo } from '../utils/debug';

const Debug: React.FC = () => {
  const { user, isAuthenticated, token } = useAppSelector((state) => state.user);

  const handleClearStorage = () => {
    clearLocalStorage();
    window.location.reload();
  };

  const handleCheckStorage = () => {
    getLocalStorageInfo();
  };

  return (
    <div style={{ padding: 20, maxWidth: 800, margin: '0 auto' }}>
      <h1>调试页面</h1>
      
      <div style={{ marginBottom: 20 }}>
        <h3>Redux 状态</h3>
        <pre style={{ 
          backgroundColor: '#f5f5f5', 
          padding: 10, 
          borderRadius: 4,
          overflow: 'auto'
        }}>
          {JSON.stringify({ user, isAuthenticated, token }, null, 2)}
        </pre>
      </div>

      <div style={{ marginBottom: 20 }}>
        <h3>操作</h3>
        <button 
          onClick={handleCheckStorage}
          style={{ 
            marginRight: 10, 
            padding: '8px 16px',
            backgroundColor: '#1890ff',
            color: 'white',
            border: 'none',
            borderRadius: 4,
            cursor: 'pointer'
          }}
        >
          检查本地存储
        </button>
        <button 
          onClick={handleClearStorage}
          style={{ 
            padding: '8px 16px',
            backgroundColor: '#ff4d4f',
            color: 'white',
            border: 'none',
            borderRadius: 4,
            cursor: 'pointer'
          }}
        >
          清除本地存储并刷新
        </button>
      </div>

      <div style={{ marginBottom: 20 }}>
        <h3>测试账户</h3>
        <div style={{ backgroundColor: '#f0f8ff', padding: 10, borderRadius: 4 }}>
          <p><strong>管理员账户：</strong> admin@example.com / 123456</p>
          <p><strong>普通用户账户：</strong> test@example.com / 123456</p>
        </div>
      </div>

      <div style={{ marginBottom: 20 }}>
        <h3>路由测试</h3>
        <div style={{ display: 'flex', gap: 10 }}>
          <a 
            href="/login" 
            style={{ 
              padding: '8px 16px',
              backgroundColor: '#52c41a',
              color: 'white',
              textDecoration: 'none',
              borderRadius: 4
            }}
          >
            登录页面
          </a>
          <a 
            href="/admin/dashboard" 
            style={{ 
              padding: '8px 16px',
              backgroundColor: '#722ed1',
              color: 'white',
              textDecoration: 'none',
              borderRadius: 4
            }}
          >
            管理员大屏
          </a>
          <a 
            href="/user/profile" 
            style={{ 
              padding: '8px 16px',
              backgroundColor: '#13c2c2',
              color: 'white',
              textDecoration: 'none',
              borderRadius: 4
            }}
          >
            用户资料
          </a>
        </div>
      </div>
    </div>
  );
};

export default Debug;
