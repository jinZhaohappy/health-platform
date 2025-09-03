import { useState, useEffect, useMemo, useCallback } from 'react';
import { useWebSocket, WebSocketStatus } from './useWebSocket';
// import { useAuthWebSocket } from './useAuthWebSocket'; // 临时注释掉
import { useBatchUpdate } from './useBatchUpdate';
import { 
  DashboardData, 
  WebSocketMessage, 
  MessageType, 
  DataLoadingState,
  DataErrorState,
  WebSocketConfig
} from '../types/dashboard';
import { dashboardService, createDashboardWebSocket } from '../services/dashboard';

// 默认 WebSocket 配置
const DEFAULT_WS_CONFIG: WebSocketConfig = {
  url: (import.meta as any).env?.VITE_WS_URL || 'ws://localhost:3000/ws/dashboard',
  reconnect: true,
  reconnectInterval: 3000,
  maxReconnectAttempts: 5,
  heartbeatInterval: 30000
};

// 获取带token的WebSocket URL
const getWebSocketUrl = (baseUrl: string): string => {
  const token = localStorage.getItem('token');
  console.log('🔍 获取token详情:', {
    exists: !!token,
    value: token,
    length: token?.length,
    isUndefinedString: token === 'undefined',
    isNull: token === null
  });
  
  // 检查token是否有效（不是null、undefined、空字符串或"undefined"字符串）
  const isValidToken = token && 
    token !== 'null' && 
    token !== 'undefined' && 
    token.trim() !== '' &&
    token !== 'null';
  
  if (isValidToken) {
    const url = new URL(baseUrl);
    url.searchParams.set('token', token);
    console.log('✅ WebSocket URL with token:', url.toString().replace(token, 'TOKEN_HIDDEN'));
    return url.toString();
  }
  
  console.log('⚠️ 没有有效token，使用原始URL进行测试连接:', baseUrl);
  // 临时允许无token连接以测试WebSocket功能
  return baseUrl;
};

// 初始数据状态
const INITIAL_LOADING_STATE: DataLoadingState = {
  overview: true,
  region_users: true,
  age_risk: true,
  region_risk: true,
  map_data: true,
  rankings: true
};

const INITIAL_ERROR_STATE: DataErrorState = {
  overview: null,
  region_users: null,
  age_risk: null,
  region_risk: null,
  map_data: null,
  rankings: null
};

export interface UseDashboardDataOptions {
  wsConfig?: Partial<WebSocketConfig>;
  batchUpdateDelay?: number;
  maxBatchSize?: number;
  enableRealtime?: boolean;
}

export interface UseDashboardDataReturn {
  data: DashboardData | null;
  loading: DataLoadingState;
  error: DataErrorState;
  wsStatus: WebSocketStatus;
  isConnected: boolean;
  reconnect: () => void;
  refresh: () => void;
  pendingUpdates: number;
  flushUpdates: () => void;
  debugInfo: {
    messageCount: number;
    lastMessageTime: string | null;
    lastMessageType: string | null;
    connectionAttempts: number;
  };
}

export const useDashboardData = (
  options: UseDashboardDataOptions = {}
): UseDashboardDataReturn => {
  const {
    wsConfig = {},
    batchUpdateDelay = 200,
    maxBatchSize = 20,
    enableRealtime = true
  } = options;

  // 检查用户是否已登录
  const isUserLoggedIn = !!localStorage.getItem('token');

  // 数据状态
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState<DataLoadingState>(INITIAL_LOADING_STATE);
  const [error, setError] = useState<DataErrorState>(INITIAL_ERROR_STATE);

  // 调试信息
  const [debugInfo, setDebugInfo] = useState({
    messageCount: 0,
    lastMessageTime: null as string | null,
    lastMessageType: null as string | null,
    connectionAttempts: 0
  });

  // WebSocket 配置
  const finalWsConfig = useMemo(() => {
    const config = {
      ...DEFAULT_WS_CONFIG,
      ...wsConfig,
      url: getWebSocketUrl(wsConfig.url || DEFAULT_WS_CONFIG.url)
    };
    console.log('WebSocket配置（带token）:', config);
    return config;
  }, [wsConfig]);

  // 批量更新处理
  const { addUpdate, flushUpdates, pendingCount } = useBatchUpdate<WebSocketMessage>({
    batchSize: maxBatchSize,
    batchDelay: batchUpdateDelay,
    onBatchUpdate: useCallback((batch: WebSocketMessage[]) => {
      console.log(`🔄 处理批量更新，共 ${batch.length} 条消息`);
      
      // 按消息类型分组处理
      const groupedUpdates = batch.reduce((acc, message) => {
        if (!acc[message.type]) {
          acc[message.type] = [];
        }
        acc[message.type].push(message);
        return acc;
      }, {} as Record<MessageType, WebSocketMessage[]>);

      // 批量应用更新
      setData(prevData => {
        if (!prevData) {
          console.log('⚠️ 没有初始数据，跳过更新');
          return prevData;
        }

        let newData = { ...prevData };
        let hasUpdates = false;

        Object.entries(groupedUpdates).forEach(([type, messages]) => {
          const messageType = type as MessageType;
          const latestMessage = messages[messages.length - 1]; // 取最新的消息

          console.log(`📊 处理消息类型: ${messageType}`, latestMessage.data);

          switch (messageType) {
            case MessageType.OVERVIEW_UPDATE:
              newData.overview = { ...newData.overview, ...latestMessage.data };
              hasUpdates = true;
              console.log('✅ 总览数据已更新');
              break;

            case MessageType.REGION_USER_UPDATE:
              newData.region_users = latestMessage.data;
              hasUpdates = true;
              console.log('✅ 地区用户数据已更新');
              break;

            case MessageType.AGE_RISK_UPDATE:
              newData.age_risk = latestMessage.data;
              hasUpdates = true;
              console.log('✅ 年龄风险数据已更新');
              break;

            case MessageType.REGION_RISK_UPDATE:
              newData.region_risk = latestMessage.data;
              hasUpdates = true;
              console.log('✅ 地区风险数据已更新');
              break;

            case MessageType.MAP_DATA_UPDATE:
              newData.map_data = latestMessage.data;
              hasUpdates = true;
              console.log('✅ 地图数据已更新');
              break;

            case MessageType.RANKING_UPDATE:
              newData.rankings = latestMessage.data;
              hasUpdates = true;
              console.log('✅ 排行榜数据已更新');
              break;

            case MessageType.FULL_DASHBOARD_UPDATE:
              newData = { ...latestMessage.data };
              hasUpdates = true;
              console.log('✅ 完整仪表板数据已更新');
              break;

            default:
              console.log(`❓ 未知的消息类型: ${messageType}`);
          }
        });

        if (hasUpdates) {
          newData.last_updated = new Date().toISOString();
          console.log('🎉 数据更新完成，新数据:', newData);
        } else {
          console.log('⚠️ 没有有效的数据更新');
        }

        return hasUpdates ? newData : prevData;
      });

      // 更新加载状态
      setLoading(prevLoading => ({
        ...prevLoading,
        overview: false,
        region_users: false,
        age_risk: false,
        region_risk: false,
        map_data: false,
        rankings: false
      }));

      // 清除错误状态
      setError(INITIAL_ERROR_STATE);

    }, [])
  });

  // 🧪 临时直接使用useWebSocket，跳过useAuthWebSocket
  const { status: wsStatus, send, reconnect } = useWebSocket({
    url: finalWsConfig.url,
    reconnect: enableRealtime ? finalWsConfig.reconnect : false,
    reconnectInterval: finalWsConfig.reconnectInterval,
    maxReconnectAttempts: finalWsConfig.maxReconnectAttempts,
    heartbeatInterval: finalWsConfig.heartbeatInterval,
    
    onMessage: useCallback((event: MessageEvent) => {
      console.log('📥 收到原始WebSocket消息:', event.data);
      
      try {
        let message: any;   
        
        if (typeof event.data === 'string') {
          message = JSON.parse(event.data);
        } else {
          message = event.data;
        }
        
        console.log('📥 解析后的WebSocket消息:', {
          type: message.type,
          hasData: !!message.data,
          dataKeys: message.data ? Object.keys(message.data) : [],
          timestamp: message.timestamp
        });
        
        // 处理认证错误
        if (message.error && message.error.includes('未授权')) {
          console.error('❌ WebSocket认证失败:', message.error);
          return;
        }
        
        // 🧪 临时测试：直接处理full_dashboard_update，跳过复杂的批量更新
        if (message.type === 'full_dashboard_update') {
          console.log('🧪 直接处理full_dashboard_update消息');
          try {
            // 直接设置数据，避免复杂的批量更新逻辑
            setData(message.data);
            console.log('✅ 完整仪表板数据直接更新成功');
            
            // 更新调试信息
            setDebugInfo(prev => ({
              ...prev,
              messageCount: prev.messageCount + 1,
              lastMessageTime: new Date().toISOString(),
              lastMessageType: message.type
            }));
            
            // 清除加载状态
            setLoading({
              overview: false,
              region_users: false,
              age_risk: false,
              region_risk: false,
              map_data: false,
              rankings: false
            });
            
            return; // 成功处理，直接返回
          } catch (directError) {
            console.error('❌ 直接处理数据失败:', directError);
            // 如果直接处理失败，继续使用原来的批量更新逻辑
          }
        }
        
        // 转换为标准格式
        const wsMessage: WebSocketMessage = {
          type: message.type || 'unknown',
          timestamp: message.timestamp || Date.now(),
          data: message.data || message
        };
        
        console.log('📋 标准化消息:', {
          type: wsMessage.type,
          isValidType: Object.values(MessageType).includes(wsMessage.type as MessageType),
          availableTypes: Object.values(MessageType)
        });
        
        // 更新调试信息
        setDebugInfo(prev => ({
          ...prev,
          messageCount: prev.messageCount + 1,
          lastMessageTime: new Date().toISOString(),
          lastMessageType: wsMessage.type
        }));
        
        // 忽略心跳消息
        const heartbeatTypes = ['heartbeat', 'pong', MessageType.HEARTBEAT];
        if (heartbeatTypes.includes(wsMessage.type as any)) {
          console.log('💓 收到心跳消息');
          return;
        }
    
        console.log('📥 准备处理实时数据:', {
          type: wsMessage.type,
          timestamp: new Date(wsMessage.timestamp).toLocaleString()
        });
        
        // 添加到批量更新队列
        try {
          addUpdate(wsMessage);
          console.log('✅ 消息已添加到更新队列');
        } catch (updateError) {
          console.error('❌ 添加到更新队列失败:', updateError);
        }
    
      } catch (error) {
        console.error('❌ 解析 WebSocket 消息失败:', error);
        console.log('原始消息:', event.data);
        if (error instanceof Error) {
          console.error('错误详情:', error.message);
        }
      }
    }, [addUpdate, setData, setDebugInfo, setLoading]),

    onOpen: useCallback((event: Event) => {
      console.log('🔗 WebSocket 连接成功');
      setDebugInfo(prev => ({
        ...prev,
        connectionAttempts: prev.connectionAttempts + 1
      }));
    }, []),

    onError: useCallback((event: Event) => {
      console.error('❌ WebSocket 连接错误:', event);
      setError(prev => ({
        ...prev,
        overview: 'WebSocket 连接失败',
        region_users: 'WebSocket 连接失败',
        age_risk: 'WebSocket 连接失败',
        region_risk: 'WebSocket 连接失败',
        map_data: 'WebSocket 连接失败',
        rankings: 'WebSocket 连接失败'
      }));
    }, [])
  });

  // 处理WebSocket连接成功后的逻辑
  useEffect(() => {
    if (wsStatus === 'connected' && typeof send === 'function') {
      console.log('🔗 WebSocket已连接，但暂时不发送消息（测试用）');
      // 临时注释掉自动发送消息
      // send({
      //   type: 'request_initial_data',
      //   timestamp: Date.now()
      // });
      
      // setTimeout(() => {
      //   console.log('📡 请求实时数据推送');
      //   send({
      //     type: 'subscribe_realtime_updates',
      //     timestamp: Date.now()
      //   });
      // }, 1000);
    }
  }, [wsStatus, send]);

  // 手动刷新数据
  const refresh = useCallback(async () => {
    try {
      console.log('🔄 手动刷新数据');
      setLoading(INITIAL_LOADING_STATE);
      setError(INITIAL_ERROR_STATE);

      const dashboardData = await dashboardService.getDashboardData();
      setData(dashboardData);
      
      console.log('✅ 数据刷新成功:', dashboardData);
    } catch (error: any) {
      console.error('❌ 数据刷新失败:', error);
      setError({
        overview: error.message,
        region_users: error.message,
        age_risk: error.message,
        region_risk: error.message,
        map_data: error.message,
        rankings: error.message
      });
    } finally {
      setLoading({
        overview: false,
        region_users: false,
        age_risk: false,
        region_risk: false,
        map_data: false,
        rankings: false
      });
    }
  }, []);

  // 计算连接状态
  const isConnected = useMemo(() => 
    wsStatus === 'connected', 
    [wsStatus]
  );

  // 初始数据获取
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        console.log('🚀 开始获取初始数据...');
        setLoading(INITIAL_LOADING_STATE);
        setError(INITIAL_ERROR_STATE);

        const dashboardData = await dashboardService.getDashboardData();
        setData(dashboardData);
        
        console.log('✅ 初始数据获取成功:', dashboardData);
      } catch (error: any) {
        console.error('❌ 获取初始数据失败:', error);
        setError({
          overview: error.message,
          region_users: error.message,
          age_risk: error.message,
          region_risk: error.message,
          map_data: error.message,
          rankings: error.message
        });
      } finally {
        setLoading({
          overview: false,
          region_users: false,
          age_risk: false,
          region_risk: false,
          map_data: false,
          rankings: false
        });
      }
    };

    // 立即获取初始数据
    fetchInitialData();
  }, []);

  // 处理连接失败或禁用实时数据的情况
  useEffect(() => {
    if (!enableRealtime) {
      console.log('⚠️ 实时数据已禁用，使用HTTP API');
    } else {
      const connectionTimer = setTimeout(() => {
        if (wsStatus === 'error' || wsStatus === 'disconnected') {
          console.log('⚠️ WebSocket连接失败，使用HTTP API获取数据');
        }
      }, 3000);

      return () => clearTimeout(connectionTimer);
    }
  }, [enableRealtime, wsStatus]);

  // 组件卸载时清理WebSocket连接
  useEffect(() => {
    return () => {
      console.log('🧹 useDashboardData组件卸载，清理WebSocket连接');
      // 这里的cleanup会在组件卸载时自动调用useWebSocket的cleanup
    };
  }, []);

  // 定期输出调试信息
  useEffect(() => {
    const debugTimer = setInterval(() => {
      if (isConnected) {
        console.log('🔍 调试信息:', {
          wsStatus,
          isConnected,
          messageCount: debugInfo.messageCount,
          lastMessageTime: debugInfo.lastMessageTime,
          lastMessageType: debugInfo.lastMessageType,
          pendingUpdates: pendingCount,
          hasData: !!data
        });
      }
    }, 10000); // 每10秒输出一次调试信息

    return () => clearInterval(debugTimer);
  }, [isConnected, debugInfo, pendingCount, data, wsStatus]);

  return {
    data,
    loading,
    error,
    wsStatus,
    isConnected,
    reconnect,
    refresh,
    pendingUpdates: pendingCount,
    flushUpdates,
    debugInfo
  };
};

export default useDashboardData;
