# API接口统一修改总结

## 修改概述
根据后端提供的接口规范，统一修改了前端所有API接口地址，确保与后端接口保持一致。

## 修改内容

### 1. 认证接口修改
**文件**: `src/services/auth.ts`

#### 修改前:
- 登录: `POST /api/login`

#### 修改后:
- 登录: `POST /api/auth/login`
- 刷新令牌: `POST /api/auth/refresh` (新增)
- 登出: `POST /api/auth/logout` (新增)

### 2. 数据接口确认
**文件**: `src/services/dashboard.ts`

#### 确认的接口:
- 大屏汇总数据: `GET /api/dashboard` ✅
- 健康数据列表: `GET /api/health-data` ✅
- 健康数据类型: `GET /api/health-data/types` ✅
- 统计数据: `GET /api/statistics` ✅

### 3. WebSocket配置
**文件**: `src/services/dashboard.ts`

#### WebSocket地址:
- `ws://localhost:3000/ws/dashboard?token=<token>`

### 4. Axios配置增强
**文件**: `src/services/axios.ts`

#### 新增功能:
- 自动令牌刷新机制
- 401错误自动处理
- 令牌过期自动重试

### 5. 测试文件更新
**文件**: 
- `test-frontend-login.js`
- `test-user-data.js`

#### 修改内容:
- 更新所有测试接口地址
- 添加完整的接口测试流程

## 新增功能

### 1. 令牌刷新机制
```typescript
// 自动处理令牌过期
if (error.response?.status === 401) {
  const refreshResponse = await refreshToken();
  if (refreshResponse.success) {
    localStorage.setItem('token', refreshResponse.data.token);
    return axiosInstance(originalRequest); // 重试原请求
  }
}
```

### 2. 完整的认证流程
```typescript
// 登录
const loginResponse = await loginUser({ username, password });

// 刷新令牌
const refreshResponse = await refreshToken();

// 登出
const logoutResponse = await logoutUser();
```

### 3. 统一的错误处理
所有接口都遵循统一的错误响应格式：
```json
{
  "success": false,
  "message": "错误描述",
  "error": "详细错误信息"
}
```

## 接口地址对照表

| 功能 | 修改前 | 修改后 |
|------|--------|--------|
| 登录 | `/api/login` | `/api/auth/login` |
| 刷新令牌 | 无 | `/api/auth/refresh` |
| 登出 | 无 | `/api/auth/logout` |
| 大屏数据 | `/api/dashboard` | `/api/dashboard` ✅ |
| 健康数据 | `/api/health-data` | `/api/health-data` ✅ |
| 数据类型 | `/api/health-data/types` | `/api/health-data/types` ✅ |
| 统计数据 | `/api/statistics` | `/api/statistics` ✅ |

## 测试验证

### 1. 登录测试
```bash
node test-frontend-login.js
```

### 2. 完整接口测试
```bash
node test-user-data.js
```

### 3. 前端功能测试
1. 访问登录页面
2. 使用测试账号登录
3. 检查大屏页面数据加载
4. 验证WebSocket连接
5. 测试登出功能

## 注意事项

### 1. 后端服务器要求
- 服务器地址: `http://localhost:3000`
- 支持CORS跨域请求
- 提供健康检查接口: `GET /health`

### 2. 认证要求
- 除登录接口外，所有接口都需要Bearer Token认证
- 令牌格式: `Authorization: Bearer <token>`

### 3. 错误处理
- 401错误会自动尝试刷新令牌
- 刷新失败会自动跳转到登录页
- 所有错误都有统一的处理机制

### 4. 实时数据
- WebSocket连接需要携带token参数
- 支持心跳机制保持连接
- 自动重连机制

## 后续优化建议

1. **环境配置**: 将API地址配置为环境变量
2. **接口文档**: 使用Swagger等工具生成接口文档
3. **类型定义**: 完善TypeScript类型定义
4. **错误监控**: 添加错误监控和日志记录
5. **性能优化**: 添加请求缓存和防抖机制

## 相关文件

### 修改的文件:
- `src/services/auth.ts` - 认证服务
- `src/services/dashboard.ts` - 数据服务
- `src/services/axios.ts` - HTTP客户端配置
- `test-frontend-login.js` - 登录测试
- `test-user-data.js` - 数据接口测试

### 新增的文件:
- `API_ENDPOINTS.md` - 接口配置文档
- `API_UNIFICATION_SUMMARY.md` - 修改总结文档

### 配置文件:
- 所有接口地址已统一为后端提供的规范
- 支持完整的认证流程
- 具备自动错误处理和重试机制
