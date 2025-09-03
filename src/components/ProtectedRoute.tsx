import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '../store/hooks';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'user';
  fallbackPath?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole,
  fallbackPath = '/login',
}) => {
  const { isAuthenticated, user } = useAppSelector((state) => state.user);
  const location = useLocation();

  // 调试信息
  console.log('ProtectedRoute Debug:', {
    isAuthenticated,
    user,
    requiredRole,
    currentPath: location.pathname
  });

  // 如果未登录，重定向到登录页
  if (!isAuthenticated) {
    console.log('用户未登录，重定向到登录页');
    return <Navigate to={fallbackPath} state={{ from: location }} replace />;
  }

  // 如果用户信息不完整，也重定向到登录页
  if (!user) {
    console.log('用户信息不完整，重定向到登录页');
    return <Navigate to={fallbackPath} state={{ from: location }} replace />;
  }

  // 如果需要特定角色权限
  if (requiredRole && user.role !== requiredRole) {
    console.log(`用户角色 ${user.role} 不匹配所需角色 ${requiredRole}`);
    // 根据用户角色重定向到对应的默认页面
    const defaultPath = user.role === 'admin' ? '/admin/dashboard' : '/user/profile';
    return <Navigate to={defaultPath} replace />;
  }

  console.log('用户认证通过，渲染受保护的内容');
  return <>{children}</>;
};

export default ProtectedRoute;
