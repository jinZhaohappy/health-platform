# Redux Toolkit + 权限管理系统

## 功能特性

### 1. Redux Toolkit 状态管理
- ✅ 使用 Redux Toolkit 管理用户状态
- ✅ 异步 action 处理登录逻辑
- ✅ 类型安全的 TypeScript 支持

### 2. Redux Persist 持久化
- ✅ 用户登录状态持久化
- ✅ 页面刷新后保持登录状态
- ✅ 只持久化必要的状态（user）

### 3. Axios 拦截器
- ✅ 请求拦截器自动附加 Token
- ✅ 响应拦截器处理 401 错误
- ✅ 401 错误自动跳转登录页

### 4. 权限路由系统
- ✅ 区分管理员和普通用户权限
- ✅ 管理员路由：`/admin/dashboard`
- ✅ 普通用户路由：`/user/profile`
- ✅ 未登录自动跳转登录页
- ✅ 权限不足自动跳转对应页面

## 测试账号

### 普通用户
- 邮箱：`test@example.com`
- 密码：`123456`
- 登录后跳转到：`/user/profile`

### 管理员
- 邮箱：`admin@example.com`
- 密码：`123456`
- 登录后跳转到：`/admin/dashboard`

## 测试功能

### 1. 登录测试
1. 访问 `http://localhost:5173/login`
2. 使用测试账号登录
3. 验证跳转到对应页面

### 2. 权限测试
1. 使用普通用户登录
2. 尝试访问 `/admin/dashboard`
3. 应该自动跳转到 `/user/profile`

### 3. 401 错误测试
1. 登录后访问 `/test-401` 页面
2. 点击"测试 401 错误"按钮
3. 应该自动跳转到登录页

### 4. 持久化测试
1. 登录后刷新页面
2. 应该保持登录状态
3. 不会跳转到登录页

### 5. 退出登录测试
1. 点击导航栏的"退出登录"按钮
2. 应该清除状态并跳转到登录页

## 文件结构

```
src/
├── store/
│   ├── index.ts              # Redux store 配置
│   ├── hooks.ts              # Redux hooks 类型
│   └── slices/
│       └── userSlice.ts      # 用户状态管理
├── services/
│   ├── auth.ts               # 认证服务
│   └── axios.ts              # Axios 配置和拦截器
├── components/
│   ├── ProtectedRoute.tsx    # 权限路由组件
│   └── Navigation.tsx        # 导航组件
└── pages/
    ├── Login.tsx             # 登录页面
    ├── AdminDashboard.tsx    # 管理员仪表板
    ├── UserProfile.tsx       # 用户个人资料
    └── Test401.tsx           # 401 测试页面
```

## 核心功能说明

### 1. 用户状态管理
- 使用 Redux Toolkit 的 `createSlice` 和 `createAsyncThunk`
- 支持登录、退出、错误处理等状态
- 自动处理加载状态和错误状态

### 2. 权限路由
- `ProtectedRoute` 组件检查用户权限
- 支持角色级别的权限控制
- 自动重定向到合适的页面

### 3. Axios 拦截器
- 请求拦截器：自动添加 Authorization 头
- 响应拦截器：处理 401 错误，自动退出登录
- 统一的错误处理机制

### 4. 持久化存储
- 使用 redux-persist 持久化用户状态
- 只持久化必要的状态，避免存储敏感信息
- 支持页面刷新后恢复状态

## 使用说明

### 添加新的受保护路由
```tsx
<Route 
  path="/admin/settings" 
  element={
    <ProtectedRoute requiredRole="admin">
      <AdminSettings />
    </ProtectedRoute>
  } 
/>
```

### 添加新的 API 调用
```tsx
import axiosInstance from '../services/axios';

const response = await axiosInstance.get('/api/users');
```

### 访问用户状态
```tsx
import { useAppSelector } from '../store/hooks';

const { user, isAuthenticated } = useAppSelector((state) => state.user);
```

### 触发登录
```tsx
import { useAppDispatch } from '../store/hooks';
import { loginAsync } from '../store/slices/userSlice';

const dispatch = useAppDispatch();
await dispatch(loginAsync({ username, password })).unwrap();
```
