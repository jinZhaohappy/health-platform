// 仪表板数据类型定义

// 总览数据
export interface OverviewData {
  total_users: number;
  total_regions: number;
  high_risk_users: number;
  avg_risk_score: number;
  update_time: string;
}

// 地区用户分布数据
export interface RegionUserData {
  name: string;
  value: number;
  percentage: number;
}

// 年龄风险分布数据
export interface AgeRiskData {
  age_group: string;
  low_risk: number;
  medium_risk: number;
  high_risk: number;
}

// 地区风险分布数据
export interface RegionRiskData {
  region: string;
  low_risk: number;
  medium_risk: number;
  high_risk: number;
}

// 地图数据
export interface MapRegionData {
  name: string;
  value: number;
  high_risk_count: number;
  hypertension_rate: number;
  diabetes_rate: number;
  total_users: number;
  coordinates?: [number, number]; // [经度, 纬度]
}

// 排行榜数据
export interface RankingData {
  name: string;
  value: string | number;
  rank: number;
}

export interface RankingSection {
  title: string;
  type: 'high_risk_count' | 'hypertension_rate' | 'diabetes_rate' | 'risk_score';
  data: RankingData[];
}

// 实时数据推送消息类型
export enum MessageType {
  OVERVIEW_UPDATE = 'overview_update',
  REGION_USER_UPDATE = 'region_user_update',
  AGE_RISK_UPDATE = 'age_risk_update',
  REGION_RISK_UPDATE = 'region_risk_update',
  MAP_DATA_UPDATE = 'map_data_update',
  RANKING_UPDATE = 'ranking_update',
  FULL_DASHBOARD_UPDATE = 'full_dashboard_update',
  HEARTBEAT = 'heartbeat'
}

// WebSocket 消息结构
export interface WebSocketMessage {
  type: MessageType;
  timestamp: number;
  data: any;
  batch_id?: string;  // 批次ID，用于批量更新
}

// 完整的仪表板数据
export interface DashboardData {
  overview: OverviewData;
  region_users: RegionUserData[];
  age_risk: AgeRiskData[];
  region_risk: RegionRiskData[];
  map_data: MapRegionData[];
  rankings: RankingSection[];
  last_updated: string;
}

// 数据加载状态
export interface DataLoadingState {
  overview: boolean;
  region_users: boolean;
  age_risk: boolean;
  region_risk: boolean;
  map_data: boolean;
  rankings: boolean;
}

// 数据错误状态
export interface DataErrorState {
  overview: string | null;
  region_users: string | null;
  age_risk: string | null;
  region_risk: string | null;
  map_data: string | null;
  rankings: string | null;
}

// 图表配置项
export interface ChartLoadingConfig {
  showLoadingAnimation: boolean;
  loadingText: string;
  emptyDataText: string;
  errorText: string;
  retryText: string;
}

// 默认图表配置
export const DEFAULT_CHART_CONFIG: ChartLoadingConfig = {
  showLoadingAnimation: true,
  loadingText: '正在加载数据...',
  emptyDataText: '暂无数据',
  errorText: '数据加载失败',
  retryText: '点击重试'
};

// API 响应格式
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message: string;
  timestamp: number;
  error_code?: string;
}

// WebSocket 连接配置
export interface WebSocketConfig {
  url: string;
  reconnect: boolean;
  reconnectInterval: number;
  maxReconnectAttempts: number;
  heartbeatInterval: number;
}
