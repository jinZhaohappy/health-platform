import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { logout, setUser } from '../store/slices/userSlice';
import { toast } from 'react-hot-toast';

interface NavigationProps {
  isDashboard?: boolean; // 是否在数据大屏页面
}

const Navigation: React.FC<NavigationProps> = ({ isDashboard = false }) => {
  const { user, isAuthenticated } = useAppSelector((state) => state.user);
  const dispatch = useAppDispatch();
  const [isVisible, setIsVisible] = useState(!isDashboard); // 数据大屏默认隐藏

  // 尝试从localStorage恢复用户信息
  useEffect(() => {
    if (isAuthenticated && !user) {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        try {
          const storedUser = JSON.parse(userStr);
          console.log('🔄 从localStorage恢复用户信息:', storedUser);
          dispatch(setUser(storedUser));
        } catch (error) {
          console.error('❌ 恢复用户信息失败:', error);
        }
      }
    }
  }, [isAuthenticated, user, dispatch]);

  // 调试信息
  console.log('🔍 Navigation组件用户信息:', {
    isAuthenticated,
    user,
    username: user?.username,
    role: user?.role,
    id: user?.id,
    localStorageUser: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user') || '{}') : null,
    localStorageToken: localStorage.getItem('token') ? '存在' : '不存在',
    userType: typeof user,
    usernameType: typeof user?.username,
    usernameLength: user?.username?.length,
    isUsernameEmpty: !user?.username,
    isUsernameUndefined: user?.username === undefined,
    isUsernameNull: user?.username === null
  });

  const handleLogout = () => {
    dispatch(logout());
    toast.success('已退出登录');
  };

  if (!isAuthenticated) {
    return null;
  }

  // 获取显示的用户名 - 优先使用Redux中的信息，如果没有则尝试从localStorage获取
  let displayUsername = user?.username;
  if (!displayUsername) {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const storedUser = JSON.parse(userStr);
        displayUsername = storedUser.username;
      } catch (error) {
        console.error('❌ 解析localStorage用户信息失败:', error);
      }
    }
  }
  displayUsername = displayUsername || '未知用户';

  // 数据大屏页面的悬浮导航栏
  if (isDashboard) {
    return (
      <>
        {/* 触发区域 - 顶部透明条 */}
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            height: '10px',
            zIndex: 1001,
            backgroundColor: 'transparent'
          }}
          onMouseEnter={() => setIsVisible(true)}
        />
        
        {/* 悬浮导航栏 */}
        <nav
          style={{
            position: 'fixed',
            top: isVisible ? 0 : '-80px',
            left: 0,
            right: 0,
            background: 'rgba(0, 21, 41, 0.95)',
            backdropFilter: 'blur(10px)',
            color: '#fff',
            padding: '12px 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            transition: 'top 0.3s ease-in-out',
            zIndex: 1000,
            borderBottom: '1px solid rgba(0, 229, 255, 0.3)',
            boxShadow: '0 2px 20px rgba(0, 0, 0, 0.5)'
          }}
          onMouseLeave={() => setIsVisible(false)}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <h3 style={{ margin: 0, color: '#00e5ff' }}>🏥 健康数据大屏</h3>
            <div style={{ display: 'flex', gap: 16 }}>
              {user?.role === 'admin' && (
                <Link 
                  to="/admin/dashboard"
                  style={{ 
                    color: '#fff', 
                    textDecoration: 'none',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(0, 229, 255, 0.2)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  📊 管理员仪表板
                </Link>
              )}
              {user?.role === 'user' && (
                <Link 
                  to="/user/profile"
                  style={{ 
                    color: '#fff', 
                    textDecoration: 'none',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(0, 229, 255, 0.2)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  👤 个人资料
                </Link>
              )}
            </div>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ color: '#00e5ff' }}>👋 欢迎，{displayUsername}</span>
            <button
              onClick={handleLogout}
              style={{
                padding: '8px 16px',
                background: 'linear-gradient(135deg, #ff4d4f, #ff7875)',
                color: '#fff',
                border: 0,
                borderRadius: '6px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                fontWeight: 'bold',
                boxShadow: '0 2px 8px rgba(255, 77, 79, 0.3)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(255, 77, 79, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(255, 77, 79, 0.3)';
              }}
            >
              🚪 退出登录
            </button>
          </div>
        </nav>
      </>
    );
  }

  // 普通页面的固定导航栏
  return (
    <nav style={{
      background: '#001529',
      color: '#fff',
      padding: '12px 24px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <h3 style={{ margin: 0 }}>健康平台</h3>
        <div style={{ display: 'flex', gap: 16 }}>
          {user?.role === 'admin' && (
            <Link 
              to="/admin/dashboard"
              style={{ color: '#fff', textDecoration: 'none' }}
            >
              管理员仪表板
            </Link>
          )}
          {user?.role === 'user' && (
            <Link 
              to="/user/profile"
              style={{ color: '#fff', textDecoration: 'none' }}
            >
              个人资料
            </Link>
          )}
          <Link 
            to="/test-401"
            style={{ color: '#fff', textDecoration: 'none' }}
          >
            测试页面
          </Link>
          <Link 
            to="/test-user-info"
            style={{ color: '#fff', textDecoration: 'none' }}
          >
            用户信息测试
          </Link>
        </div>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <span>欢迎，{displayUsername}</span>
        <button
          onClick={handleLogout}
          style={{
            padding: '6px 12px',
            background: '#ff4d4f',
            color: '#fff',
            border: 0,
            borderRadius: 4,
            cursor: 'pointer',
          }}
        >
          退出登录
        </button>
      </div>
    </nav>
  );
};

export default Navigation;
