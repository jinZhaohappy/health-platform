# 实时数据推送 API 文档

## 概述

本文档描述了健康平台大屏实时数据推送的前后端接口规范。前端使用 WebSocket 与后端建立实时连接，支持数据批量更新、性能优化和错误处理。

## WebSocket 连接

### 连接地址
```
ws://localhost:3001/dashboard
```

### 连接配置
```typescript
interface WebSocketConfig {
  url: string;
  reconnect: boolean;
  reconnectInterval: number;
  maxReconnectAttempts: number;
  heartbeatInterval: number;
}
```

### 默认配置
```typescript
const DEFAULT_CONFIG = {
  url: 'ws://localhost:3001/dashboard',
  reconnect: true,
  reconnectInterval: 3000,
  maxReconnectAttempts: 5,
  heartbeatInterval: 30000
}
```

## 消息格式

### 基础消息结构
```typescript
interface WebSocketMessage {
  type: MessageType;
  timestamp: number;
  data: any;
  batch_id?: string;  // 批次ID，用于批量更新
}
```

### 消息类型
```typescript
enum MessageType {
  // 数据更新类型
  OVERVIEW_UPDATE = 'overview_update',
  REGION_USER_UPDATE = 'region_user_update', 
  AGE_RISK_UPDATE = 'age_risk_update',
  REGION_RISK_UPDATE = 'region_risk_update',
  MAP_DATA_UPDATE = 'map_data_update',
  RANKING_UPDATE = 'ranking_update',
  FULL_DASHBOARD_UPDATE = 'full_dashboard_update',
  
  // 系统消息类型
  HEARTBEAT = 'heartbeat',
  REQUEST_INITIAL_DATA = 'request_initial_data',
  REQUEST_REFRESH = 'request_refresh'
}
```

## 数据结构定义

### 总览数据
```typescript
interface OverviewData {
  total_users: number;
  total_regions: number;
  high_risk_users: number;
  avg_risk_score: number;
  update_time: string;
}
```

### 地区用户分布数据
```typescript
interface RegionUserData {
  name: string;
  value: number;
  percentage: number;
}
```

### 年龄风险分布数据
```typescript
interface AgeRiskData {
  age_group: string;
  low_risk: number;
  medium_risk: number;
  high_risk: number;
}
```

### 地区风险分布数据
```typescript
interface RegionRiskData {
  region: string;
  low_risk: number;
  medium_risk: number;
  high_risk: number;
}
```

### 地图数据
```typescript
interface MapRegionData {
  name: string;
  value: number;
  high_risk_count: number;
  hypertension_rate: number;
  diabetes_rate: number;
  total_users: number;
  coordinates?: [number, number]; // [经度, 纬度]
}
```

### 排行榜数据
```typescript
interface RankingData {
  name: string;
  value: string | number;
  rank: number;
}

interface RankingSection {
  title: string;
  type: 'high_risk_count' | 'hypertension_rate' | 'diabetes_rate' | 'risk_score';
  data: RankingData[];
}
```

### 完整仪表板数据
```typescript
interface DashboardData {
  overview: OverviewData;
  region_users: RegionUserData[];
  age_risk: AgeRiskData[];
  region_risk: RegionRiskData[];
  map_data: MapRegionData[];
  rankings: RankingSection[];
  last_updated: string;
}
```

## 前端到后端消息

### 1. 请求初始数据
```json
{
  "type": "request_initial_data",
  "timestamp": 1640995200000
}
```

### 2. 请求刷新数据
```json
{
  "type": "request_refresh", 
  "timestamp": 1640995200000
}
```

### 3. 心跳包
```json
{
  "type": "ping",
  "timestamp": 1640995200000
}
```

## 后端到前端消息

### 1. 总览数据更新
```json
{
  "type": "overview_update",
  "timestamp": 1640995200000,
  "data": {
    "total_users": 25600,
    "total_regions": 21,
    "high_risk_users": 5870,
    "avg_risk_score": 68,
    "update_time": "2024-01-01 10:30:00"
  }
}
```

### 2. 地区用户分布更新
```json
{
  "type": "region_user_update",
  "timestamp": 1640995200000,
  "data": [
    { "name": "成都市", "value": 4560, "percentage": 17.8 },
    { "name": "绵阳市", "value": 3240, "percentage": 12.7 },
    { "name": "德阳市", "value": 2890, "percentage": 11.3 },
    { "name": "南充市", "value": 2670, "percentage": 10.4 },
    { "name": "其他地区", "value": 2340, "percentage": 9.1 }
  ]
}
```

### 3. 年龄风险分布更新
```json
{
  "type": "age_risk_update",
  "timestamp": 1640995200000,
  "data": [
    {
      "age_group": "18-30岁",
      "low_risk": 1200,
      "medium_risk": 800,
      "high_risk": 400
    },
    {
      "age_group": "31-40岁", 
      "low_risk": 980,
      "medium_risk": 1200,
      "high_risk": 600
    }
  ]
}
```

### 4. 地图数据更新
```json
{
  "type": "map_data_update",
  "timestamp": 1640995200000,
  "data": [
    {
      "name": "成都市",
      "value": 85,
      "high_risk_count": 1200,
      "hypertension_rate": 0.25,
      "diabetes_rate": 0.12,
      "total_users": 4560,
      "coordinates": [104.066, 30.657]
    }
  ]
}
```

### 5. 排行榜数据更新
```json
{
  "type": "ranking_update",
  "timestamp": 1640995200000,
  "data": [
    {
      "title": "高风险人数排行",
      "type": "high_risk_count",
      "data": [
        { "name": "成都市", "value": 456, "rank": 1 },
        { "name": "绵阳市", "value": 234, "rank": 2 }
      ]
    }
  ]
}
```

### 6. 完整数据更新
```json
{
  "type": "full_dashboard_update",
  "timestamp": 1640995200000,
  "data": {
    "overview": { /* OverviewData */ },
    "region_users": [ /* RegionUserData[] */ ],
    "age_risk": [ /* AgeRiskData[] */ ],
    "region_risk": [ /* RegionRiskData[] */ ],
    "map_data": [ /* MapRegionData[] */ ],
    "rankings": [ /* RankingSection[] */ ],
    "last_updated": "2024-01-01T10:30:00Z"
  }
}
```

### 7. 心跳响应
```json
{
  "type": "pong",
  "timestamp": 1640995200000
}
```

## 批量更新机制

### 批量配置
```typescript
interface BatchUpdateOptions {
  batchSize: number;          // 批次大小，默认 20
  batchDelay: number;         // 批处理延迟，默认 200ms
  maxWaitTime: number;        // 最大等待时间，默认 1000ms
}
```

### 批量更新示例
当后端需要发送多个更新时，可以添加 `batch_id` 字段：

```json
{
  "type": "overview_update", 
  "timestamp": 1640995200000,
  "batch_id": "batch_001",
  "data": { /* 数据 */ }
}
```

前端会自动将相同 `batch_id` 的消息进行批量处理。

## 错误处理

### 连接错误
```typescript
interface ConnectionError {
  code: string;
  message: string;
  timestamp: number;
}
```

### 数据错误
```typescript
interface DataError {
  type: MessageType;
  error: string;
  timestamp: number;
}
```

## 性能优化

### 前端优化措施
1. **useMemo**: 缓存图表配置计算
2. **React.memo**: 避免不必要的组件重渲染
3. **批量更新**: 减少DOM操作频率
4. **懒加载**: 图表按需渲染
5. **虚拟化**: 大数据列表优化

### 后端优化建议
1. **数据压缩**: 使用 gzip 压缩 WebSocket 消息
2. **增量更新**: 只发送变化的数据
3. **频率控制**: 限制更新频率，避免过度推送
4. **连接池**: 管理 WebSocket 连接
5. **负载均衡**: 分布式部署支持

## 监控和调试

### 前端监控
```typescript
// 性能监控
const { onChartReady } = useChartPerformance('ChartName');

// 连接状态监控
console.log('WebSocket Status:', wsStatus);
console.log('Pending Updates:', pendingUpdates);
```

### 调试信息
前端会输出详细的调试信息：
- WebSocket 连接状态变化
- 消息接收和处理日志
- 图表渲染性能数据
- 批量更新处理统计

### 错误日志
所有错误都会记录到控制台，包括：
- WebSocket 连接错误
- 数据解析错误
- 图表渲染错误
- 组件更新错误

## 部署配置

### 环境变量
```bash
# WebSocket 服务地址
REACT_APP_WS_URL=ws://localhost:3001/dashboard

# 批量更新配置
REACT_APP_BATCH_SIZE=20
REACT_APP_BATCH_DELAY=200
REACT_APP_MAX_WAIT_TIME=1000

# 调试模式
REACT_APP_DEBUG_MODE=true
```

### 生产环境配置
```bash
# 使用 WSS 加密连接
REACT_APP_WS_URL=wss://api.health-platform.com/dashboard

# 优化批量处理
REACT_APP_BATCH_SIZE=50
REACT_APP_BATCH_DELAY=100
REACT_APP_MAX_WAIT_TIME=500

# 禁用调试模式
REACT_APP_DEBUG_MODE=false
```

## 安全考虑

1. **身份验证**: WebSocket 连接需要携带有效的 JWT token
2. **数据验证**: 前端需要验证接收到的数据格式
3. **CORS 配置**: 后端需要正确配置跨域策略
4. **加密传输**: 生产环境使用 WSS 协议
5. **频率限制**: 防止恶意客户端发送过多请求

## 测试指南

### 单元测试
- WebSocket Hook 测试
- 数据处理逻辑测试
- 图表组件测试

### 集成测试
- WebSocket 连接测试
- 数据流测试
- 错误处理测试

### 性能测试
- 大数据量渲染测试
- 批量更新性能测试
- 内存泄漏测试
