import { useState, useEffect, useRef, useCallback } from 'react';

// WebSocket 连接状态
export enum WebSocketStatus {
  CONNECTING = 'connecting',
  CONNECTED = 'connected',
  DISCONNECTED = 'disconnected',
  ERROR = 'error',
  RECONNECTING = 'reconnecting'
}

// WebSocket 配置选项
export interface WebSocketOptions {
  url: string;
  protocols?: string | string[];
  reconnect?: boolean;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
  heartbeatInterval?: number;
  onOpen?: (event: Event) => void;
  onClose?: (event: CloseEvent) => void;
  onError?: (event: Event) => void;
  onMessage?: (event: MessageEvent) => void;
}

// 默认配置
const DEFAULT_OPTIONS: Partial<WebSocketOptions> = {
  reconnect: true,
  reconnectInterval: 3000,
  maxReconnectAttempts: 5,
  heartbeatInterval: 30000,
};

export interface UseWebSocketReturn {
  status: WebSocketStatus;
  send: (data: any) => void;
  close: () => void;
  reconnect: () => void;
  lastMessage: any;
  error: Error | null;
}

export const useWebSocket = (options: WebSocketOptions): UseWebSocketReturn => {
  const [status, setStatus] = useState<WebSocketStatus>(WebSocketStatus.DISCONNECTED);
  const [lastMessage, setLastMessage] = useState<any>(null);
  const [error, setError] = useState<Error | null>(null);
  
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const heartbeatIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const optionsRef = useRef({ ...DEFAULT_OPTIONS, ...options });
  


  // 更新选项
  useEffect(() => {
    optionsRef.current = { ...DEFAULT_OPTIONS, ...options };
  }, [options]);

  // 清理定时器
  const clearTimers = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current);
      heartbeatIntervalRef.current = null;
    }
  }, []);

  // 发送心跳包
  const startHeartbeat = useCallback(() => {
    const { heartbeatInterval } = optionsRef.current;
    if (heartbeatInterval && wsRef.current?.readyState === WebSocket.OPEN) {
      heartbeatIntervalRef.current = setInterval(() => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({ type: 'ping', timestamp: Date.now() }));
        }
      }, heartbeatInterval);
    }
  }, []);

  // 连接 WebSocket
  const connect = useCallback(() => {
    const { url, protocols, onOpen, onClose, onError, onMessage } = optionsRef.current;
    
    try {
      setStatus(WebSocketStatus.CONNECTING);
      setError(null);
      

      
      wsRef.current = new WebSocket(url, protocols);

      wsRef.current.onopen = (event) => {
        console.log('🔗 WebSocket 连接已建立');
        console.log('📊 连接详情:', {
          readyState: wsRef.current?.readyState,
          url: wsRef.current?.url,
          protocol: wsRef.current?.protocol
        });
        setStatus(WebSocketStatus.CONNECTED);
        reconnectAttemptsRef.current = 0;
        
        startHeartbeat();
        onOpen?.(event);
      };

      wsRef.current.onmessage = (event) => {
        try {
          console.log('收到原始WebSocket消息:', event.data);
          
          let data;
          if (typeof event.data === 'string') {
            data = JSON.parse(event.data);
          } else {
            data = event.data;
          }
          
          console.log('解析后的消息数据:', data);
          
          // 处理心跳响应
          if (data.type === 'pong' || data.type === 'heartbeat') {
            console.log('收到心跳响应');
            return;
          }
          

          
          setLastMessage(data);
          onMessage?.(event);
        } catch (err) {
          console.error('解析消息失败:', err, '原始数据:', event.data);
          
          // 检查是否是认证错误的原始消息
          if (typeof event.data === 'string' && event.data.includes('未授权')) {
            console.error('❌ 收到认证错误，停止重连');
            setStatus(WebSocketStatus.ERROR);
            setError(new Error('WebSocket认证失败'));
            clearTimers();
            if (wsRef.current) {
              wsRef.current.close();
              wsRef.current = null;
            }
            return;
          }
          
          // 尝试直接处理原始数据
          const rawData = {
            type: 'raw_message',
            timestamp: Date.now(),
            data: event.data
          };
          
          setLastMessage(rawData);
          onMessage?.(event);
        }
      };

      wsRef.current.onclose = (event) => {
        console.log('WebSocket 连接已关闭', event.code, event.reason);
        setStatus(WebSocketStatus.DISCONNECTED);
        clearTimers();
        onClose?.(event);
        
        // 检查是否应该重连
        const { reconnect, maxReconnectAttempts, reconnectInterval } = optionsRef.current;
        const shouldReconnect = reconnect && 
          reconnectAttemptsRef.current < (maxReconnectAttempts || 5) &&
          event.code !== 1000; // 1000表示正常关闭，不需要重连
        
        if (shouldReconnect) {
          setStatus(WebSocketStatus.RECONNECTING);
          reconnectAttemptsRef.current++;
          console.log(`准备重连，第 ${reconnectAttemptsRef.current} 次尝试（关闭代码：${event.code}）`);
          
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, reconnectInterval);
        } else {
          console.log('🛑 不重连：', {
            reconnect,
            attempts: reconnectAttemptsRef.current,
            maxAttempts: maxReconnectAttempts,
            closeCode: event.code,
            reason: event.reason
          });
        }
      };

      wsRef.current.onerror = (event) => {
        console.error('WebSocket 错误:', event);
        setStatus(WebSocketStatus.ERROR);
        setError(new Error('WebSocket connection error'));
        onError?.(event);
      };

    } catch (err) {
      console.error('创建 WebSocket 连接失败:', err);
      setStatus(WebSocketStatus.ERROR);
      setError(err instanceof Error ? err : new Error('Failed to create WebSocket'));
    }
  }, [clearTimers, startHeartbeat]);

  // 发送消息
  const send = useCallback((data: any) => {
    console.log('尝试发送消息，当前状态:', status, 'WebSocket状态:', wsRef.current?.readyState, 'WebSocket存在:', !!wsRef.current);
    
    // 检查WebSocket实例是否存在且状态为OPEN
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      try {
        const message = typeof data === 'string' ? data : JSON.stringify(data);
        wsRef.current.send(message);
        console.log('✅ 消息发送成功:', message);
      } catch (err) {
        console.error('❌ 发送消息失败:', err);
        setError(err instanceof Error ? err : new Error('Failed to send message'));
      }
    } else {
      console.warn('❌ WebSocket 未连接，无法发送消息', {
        status,
        readyState: wsRef.current?.readyState,
        wsExists: !!wsRef.current,
        readyStateName: wsRef.current ? ['CONNECTING', 'OPEN', 'CLOSING', 'CLOSED'][wsRef.current.readyState] : 'NO_WS'
      });
      
      // 如果状态不一致，尝试重连
      if (status === 'connected' && (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN)) {
        console.log('🔄 检测到状态不一致，尝试重连...');
        setStatus(WebSocketStatus.DISCONNECTED);
        setTimeout(() => {
          connect();
        }, 1000);
      }
    }
  }, [status, connect]);

  // 关闭连接
  const close = useCallback(() => {
    clearTimers();
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setStatus(WebSocketStatus.DISCONNECTED);
  }, [clearTimers]);

  // 手动重连
  const reconnect = useCallback(() => {
    close();
    reconnectAttemptsRef.current = 0;
    connect();
  }, [close, connect]);

  // 初始化连接
  useEffect(() => {
    connect();

    return () => {
      close();
    };
  }, [connect, close]);

  return {
    status,
    send,
    close,
    reconnect,
    lastMessage,
    error
  };
};

export default useWebSocket;
