import React, { useEffect } from 'react';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { loginAsync } from '../store/slices/userSlice';

const SimpleTest: React.FC = () => {
  const { user, isAuthenticated, loading, error } = useAppSelector((state) => state.user);
  const dispatch = useAppDispatch();

  useEffect(() => {
    console.log('SimpleTest组件挂载');
    console.log('当前状态:', { user, isAuthenticated, loading, error });
  }, [user, isAuthenticated, loading, error]);

  const handleTestLogin = async () => {
    console.log('开始测试登录...');
    try {
      await dispatch(loginAsync({
        username: 'admin@example.com',
        password: 'admin123'
      })).unwrap();
      console.log('测试登录成功');
    } catch (err) {
      console.error('测试登录失败:', err);
    }
  };

  const handleClearStorage = () => {
    localStorage.clear();
    console.log('已清除localStorage');
    window.location.reload();
  };

  return (
    <div style={{ padding: 24, maxWidth: 800, margin: '0 auto' }}>
      <h1>简单测试页面</h1>
      
      <div style={{ marginBottom: 20 }}>
        <h3>当前状态</h3>
        <pre style={{ background: '#f5f5f5', padding: 10, borderRadius: 4 }}>
          {JSON.stringify({
            isAuthenticated,
            user,
            loading,
            error
          }, null, 2)}
        </pre>
      </div>

      <div style={{ marginBottom: 20 }}>
        <h3>localStorage信息</h3>
        <pre style={{ background: '#f0f8ff', padding: 10, borderRadius: 4 }}>
          {JSON.stringify({
            token: localStorage.getItem('token') ? '存在' : '不存在',
            user: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user') || '{}') : null
          }, null, 2)}
        </pre>
      </div>

      <div style={{ marginBottom: 20 }}>
        <h3>操作按钮</h3>
        <button 
          onClick={handleTestLogin}
          style={{ 
            marginRight: 10, 
            padding: '10px 20px',
            backgroundColor: '#1890ff',
            color: 'white',
            border: 'none',
            borderRadius: 4,
            cursor: 'pointer'
          }}
          disabled={loading}
        >
          {loading ? '登录中...' : '测试登录'}
        </button>
        
        <button 
          onClick={handleClearStorage}
          style={{ 
            padding: '10px 20px',
            backgroundColor: '#ff4d4f',
            color: 'white',
            border: 'none',
            borderRadius: 4,
            cursor: 'pointer'
          }}
        >
          清除存储
        </button>
      </div>

      <div style={{ marginBottom: 20 }}>
        <h3>导航链接</h3>
        <a 
          href="/admin/dashboard"
          style={{ 
            marginRight: 10,
            color: '#1890ff',
            textDecoration: 'none'
          }}
        >
          管理员大屏
        </a>
        <a 
          href="/user/profile"
          style={{ 
            marginRight: 10,
            color: '#1890ff',
            textDecoration: 'none'
          }}
        >
          用户资料
        </a>
        <a 
          href="/test-user-info"
          style={{ 
            color: '#1890ff',
            textDecoration: 'none'
          }}
        >
          用户信息测试
        </a>
      </div>

      <div style={{ marginBottom: 20 }}>
        <h3>调试信息</h3>
        <p>请打开浏览器控制台查看详细的调试信息</p>
        <p>如果页面没有自动刷新，说明修复成功</p>
      </div>
    </div>
  );
};

export default SimpleTest;
