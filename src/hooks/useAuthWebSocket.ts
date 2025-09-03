import { useEffect, useRef } from 'react';
import { useAppSelector } from '../store/hooks';
import { useWebSocket, WebSocketStatus, WebSocketOptions } from './useWebSocket';

/**
 * 带认证管理的WebSocket Hook
 * 当用户登出时自动断开连接，登录时自动连接
 */
export const useAuthWebSocket = (options: WebSocketOptions) => {
  const { isAuthenticated } = useAppSelector((state) => state.user);
  const prevAuthenticatedRef = useRef(isAuthenticated);
  const wsConnectionRef = useRef<ReturnType<typeof useWebSocket> | null>(null);

  // 只有在认证状态下才创建WebSocket连接
  const token = localStorage.getItem('token');
  const hasValidToken = token && 
    token !== 'undefined' && 
    token !== 'null' && 
    token.trim() !== '';
  
  // 临时允许已认证用户连接WebSocket（即使没有token）
  // TODO: 生产环境中应该要求有效token
  const shouldConnect = isAuthenticated; // 暂时移除 && hasValidToken 的要求

  console.log('🔐 useAuthWebSocket状态:', {
    isAuthenticated,
    hasToken: !!localStorage.getItem('token'),
    hasValidToken,
    tokenValue: token,
    shouldConnect,
    prevAuthenticated: prevAuthenticatedRef.current
  });

  // 创建或销毁WebSocket连接
  const ws = useWebSocket({
    ...options,
    reconnect: shouldConnect ? options.reconnect : false,
  });

  // 监听认证状态变化
  useEffect(() => {
    const wasAuthenticated = prevAuthenticatedRef.current;
    const isNowAuthenticated = isAuthenticated;

    console.log('🔐 认证状态变化:', {
      was: wasAuthenticated,
      now: isNowAuthenticated,
      shouldConnect
    });

    // 如果从已认证变为未认证，强制关闭WebSocket
    if (wasAuthenticated && !isNowAuthenticated) {
      console.log('🔐 用户已登出，强制关闭WebSocket连接');
      ws.close();
    }

    prevAuthenticatedRef.current = isNowAuthenticated;
  }, [isAuthenticated, ws]);

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      console.log('🧹 useAuthWebSocket卸载，清理WebSocket');
      ws.close();
    };
  }, [ws]);

  // 如果用户未认证，返回断开状态
  if (!shouldConnect) {
    return {
      ...ws,
      status: WebSocketStatus.DISCONNECTED,
      isConnected: false,
      send: () => console.warn('用户未认证，无法发送WebSocket消息'),
    };
  }

  return ws;
};

export default useAuthWebSocket;
