import axiosInstance from './axios';
import { DashboardData } from '../types/dashboard';

// 大屏数据接口
export const dashboardService = {
  // 获取完整的大屏数据
  async getDashboardData(): Promise<DashboardData> {
    try {
      const response = await axiosInstance.get('/api/dashboard');
      return response.data.data;
    } catch (error: any) {
      console.error('获取大屏数据失败:', error);
      throw new Error(error.response?.data?.error || '获取数据失败');
    }
  },

  // 获取健康数据列表
  async getHealthData(params?: {
    page?: number;
    limit?: number;
    type?: string;
    userId?: number;
  }) {
    try {
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.type) queryParams.append('type', params.type);
      if (params?.userId) queryParams.append('userId', params.userId.toString());

      const url = `/api/health-data${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      const response = await axiosInstance.get(url);
      return response.data.data;
    } catch (error: any) {
      console.error('获取健康数据失败:', error);
      throw new Error(error.response?.data?.error || '获取健康数据失败');
    }
  },

  // 获取健康数据类型
  async getHealthDataTypes(): Promise<string[]> {
    try {
      const response = await axiosInstance.get('/api/health-data/types');
      return response.data.data;
    } catch (error: any) {
      console.error('获取健康数据类型失败:', error);
      throw new Error(error.response?.data?.error || '获取数据类型失败');
    }
  },

  // 获取统计数据
  async getStatistics(params?: {
    type?: string;
    date_range?: string;
  }) {
    try {
      const queryParams = new URLSearchParams();
      if (params?.type) queryParams.append('type', params.type);
      if (params?.date_range) queryParams.append('date_range', params.date_range);

      const url = `/api/statistics${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      const response = await axiosInstance.get(url);
      return response.data.data;
    } catch (error: any) {
      console.error('获取统计数据失败:', error);
      throw new Error(error.response?.data?.error || '获取统计数据失败');
    }
  }
};

// WebSocket 连接管理
export class DashboardWebSocket {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval = 3000;
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private messageHandlers: Map<string, (data: any) => void> = new Map();

  constructor(private token: string) {}

  // 连接WebSocket
  connect() {
    try {
      // 使用后端提供的WebSocket地址
      this.ws = new WebSocket(`ws://localhost:3000/ws/dashboard?token=${this.token}`);
      
      this.ws.onopen = () => {
        console.log('WebSocket 连接成功');
        this.reconnectAttempts = 0;
        this.startHeartbeat();
      };

      this.ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          this.handleMessage(message);
        } catch (error) {
          console.error('解析WebSocket消息失败:', error);
        }
      };

      this.ws.onclose = (event) => {
        console.log('WebSocket 连接关闭:', event.code, event.reason);
        this.stopHeartbeat();
        this.handleReconnect();
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket 连接错误:', error);
      };
    } catch (error) {
      console.error('创建WebSocket连接失败:', error);
    }
  }

  // 处理消息
  private handleMessage(message: any) {
    const { type, data, timestamp } = message;
    
    // 处理心跳消息
    if (type === 'heartbeat') {
      console.log('收到心跳消息:', timestamp);
      return;
    }

    // 调用对应的消息处理器
    const handler = this.messageHandlers.get(type);
    if (handler) {
      handler(data);
    } else {
      console.log('未处理的消息类型:', type, data);
    }
  }

  // 添加消息处理器
  onMessage(type: string, handler: (data: any) => void) {
    this.messageHandlers.set(type, handler);
  }

  // 移除消息处理器
  offMessage(type: string) {
    this.messageHandlers.delete(type);
  }

  // 处理重连
  private handleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`尝试重连 (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
      
      setTimeout(() => {
        this.connect();
      }, this.reconnectInterval);
    } else {
      console.error('WebSocket 重连失败，已达到最大重试次数');
    }
  }

  // 开始心跳
  private startHeartbeat() {
    this.heartbeatInterval = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({
          type: 'heartbeat',
          timestamp: Date.now()
        }));
      }
    }, 30000); // 30秒发送一次心跳
  }

  // 停止心跳
  private stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  // 断开连接
  disconnect() {
    this.stopHeartbeat();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  // 发送消息
  send(type: string, data: any) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type,
        data,
        timestamp: Date.now()
      }));
    } else {
      console.warn('WebSocket 未连接，无法发送消息');
    }
  }
}

// 创建WebSocket实例的工厂函数
export function createDashboardWebSocket(token: string): DashboardWebSocket {
  return new DashboardWebSocket(token);
}
