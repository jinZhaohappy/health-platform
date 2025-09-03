# API接口配置文档

## 基础配置
- **后端服务器地址**: `http://localhost:3000`
- **WebSocket地址**: `ws://localhost:3000/ws/dashboard`

## 认证相关接口

### 登录
- **URL**: `POST /api/auth/login`
- **请求体**:
  ```json
  {
    "username": "admin@example.com",
    "password": "admin123"
  }
  ```
- **响应**:
  ```json
  {
    "success": true,
    "message": "登录成功",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": 1,
        "username": "admin@example.com",
        "role": "admin"
      }
    }
  }
  ```

### 刷新令牌
- **URL**: `POST /api/auth/refresh`
- **请求头**: `Authorization: Bearer <token>`
- **响应**:
  ```json
  {
    "success": true,
    "message": "令牌刷新成功",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    }
  }
  ```

### 登出
- **URL**: `POST /api/auth/logout`
- **请求头**: `Authorization: Bearer <token>`
- **响应**:
  ```json
  {
    "success": true,
    "message": "登出成功"
  }
  ```

## 数据相关接口

### 大屏汇总数据
- **URL**: `GET /api/dashboard`
- **请求头**: `Authorization: Bearer <token>`
- **响应**:
  ```json
  {
    "success": true,
    "message": "获取成功",
    "data": {
      "overview": {
        "totalUsers": 1000,
        "totalRecords": 5000,
        "activeUsers": 800,
        "healthScore": 85.5
      },
      "charts": {
        "userGrowth": [...],
        "healthTrends": [...],
        "regionalData": [...]
      }
    }
  }
  ```

### 健康数据列表
- **URL**: `GET /api/health-data`
- **请求头**: `Authorization: Bearer <token>`
- **查询参数**:
  - `page`: 页码 (可选)
  - `limit`: 每页数量 (可选)
  - `type`: 数据类型 (可选)
  - `userId`: 用户ID (可选)
- **响应**:
  ```json
  {
    "success": true,
    "message": "获取成功",
    "data": [
      {
        "id": 1,
        "userId": 1,
        "type": "blood_pressure",
        "value": "120/80",
        "unit": "mmHg",
        "recordedAt": "2024-01-01T10:00:00Z"
      }
    ]
  }
  ```

### 健康数据类型
- **URL**: `GET /api/health-data/types`
- **请求头**: `Authorization: Bearer <token>`
- **响应**:
  ```json
  {
    "success": true,
    "message": "获取成功",
    "data": [
      "blood_pressure",
      "heart_rate",
      "blood_sugar",
      "weight",
      "temperature"
    ]
  }
  ```

### 统计数据
- **URL**: `GET /api/statistics`
- **请求头**: `Authorization: Bearer <token>`
- **查询参数**:
  - `type`: 统计类型 (可选)
  - `date_range`: 日期范围 (可选)
- **响应**:
  ```json
  {
    "success": true,
    "message": "获取成功",
    "data": {
      "userStats": {
        "total": 1000,
        "active": 800,
        "newThisMonth": 50
      },
      "healthStats": {
        "averageScore": 85.5,
        "improvementRate": 12.3
      }
    }
  }
  ```

## WebSocket接口

### 实时数据连接
- **URL**: `ws://localhost:3000/ws/dashboard?token=<token>`
- **消息格式**:
  ```json
  {
    "type": "data_update",
    "data": {
      "userId": 1,
      "healthData": {...}
    },
    "timestamp": 1640995200000
  }
  ```

### 心跳消息
- **发送**:
  ```json
  {
    "type": "heartbeat",
    "timestamp": 1640995200000
  }
  ```
- **接收**:
  ```json
  {
    "type": "heartbeat",
    "timestamp": 1640995200000
  }
  ```

## 错误响应格式

### 通用错误
```json
{
  "success": false,
  "message": "错误描述",
  "error": "详细错误信息"
}
```

### 认证错误 (401)
```json
{
  "success": false,
  "message": "未授权访问",
  "error": "Token已过期或无效"
}
```

### 验证错误 (400)
```json
{
  "success": false,
  "message": "请求参数错误",
  "error": "邮箱和密码不能为空"
}
```

## 前端使用示例

### 登录
```typescript
import { loginUser } from '../services/auth';

const response = await loginUser({
  username: 'admin@example.com',
  password: 'admin123'
});
```

### 获取大屏数据
```typescript
import { dashboardService } from '../services/dashboard';

const data = await dashboardService.getDashboardData();
```

### WebSocket连接
```typescript
import { createDashboardWebSocket } from '../services/dashboard';

const ws = createDashboardWebSocket(token);
ws.connect();
ws.onMessage('data_update', (data) => {
  console.log('收到实时数据:', data);
});
```

## 注意事项

1. **认证**: 除登录接口外，所有接口都需要在请求头中携带 `Authorization: Bearer <token>`
2. **错误处理**: 所有接口都遵循统一的错误响应格式
3. **分页**: 列表接口支持分页，使用 `page` 和 `limit` 参数
4. **实时数据**: 使用WebSocket连接获取实时数据更新
5. **令牌刷新**: 当令牌过期时，自动调用刷新接口获取新令牌
