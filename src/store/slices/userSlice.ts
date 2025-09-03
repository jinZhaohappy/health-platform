import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { loginUser } from '../../services/auth';

export interface User {
  id: number;
  username: string;
  role: 'admin' | 'user';
}

export interface UserState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

// 简化的初始状态
const initialState: UserState = {
  user: null,
  token: null,
  refreshToken: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

// 异步登录 action
export const loginAsync = createAsyncThunk(
  'user/login',
  async (credentials: { username: string; password: string }, { rejectWithValue }) => {
    console.log('🔍 Redux登录请求参数:', {
      username: credentials.username,
      password: credentials.password ? '***' : 'undefined',
      usernameLength: credentials.username?.length,
      passwordLength: credentials.password?.length,
      usernameTrimmed: credentials.username?.trim(),
      passwordTrimmed: credentials.password?.trim(),
      usernameTrimmedLength: credentials.username?.trim()?.length,
      passwordTrimmedLength: credentials.password?.trim()?.length
    });
    
    try {
      const response = await loginUser(credentials);
      console.log('✅ 登录API响应:', {
        success: response.success,
        message: response.message,
        hasAccessToken: !!response.data?.accessToken,
        hasRefreshToken: !!response.data?.refreshToken,
        hasUser: !!response.data?.user,
        userData: response.data?.user
      });
      
      if (response.success) {
        // 保存accessToken到localStorage
        if (response.data.accessToken && response.data.accessToken !== 'undefined') {
          localStorage.setItem('token', response.data.accessToken);
          console.log('💾 已保存accessToken到localStorage');
        } else {
          console.warn('⚠️ 登录响应中没有有效的accessToken');
          localStorage.removeItem('token'); // 清除旧的token
        }
        
        // 保存refreshToken到localStorage
        if (response.data.refreshToken && response.data.refreshToken !== 'undefined') {
          localStorage.setItem('refreshToken', response.data.refreshToken);
          console.log('💾 已保存refreshToken到localStorage');
        } else {
          console.warn('⚠️ 登录响应中没有有效的refreshToken');
          localStorage.removeItem('refreshToken'); // 清除旧的refreshToken
        }
        
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        console.log('💾 已保存到localStorage:', {
          accessToken: response.data.accessToken ? '存在' : '不存在',
          refreshToken: response.data.refreshToken ? '存在' : '不存在',
          accessTokenValue: response.data.accessToken,
          refreshTokenValue: response.data.refreshToken,
          user: response.data.user
        });
        
        // 为了兼容现有代码，将accessToken作为token返回
        return {
          ...response.data,
          token: response.data.accessToken
        };
      } else {
        return rejectWithValue(response.message || '登录失败');
      }
    } catch (error: any) {
      console.error('❌ Redux登录错误:', error);
      return rejectWithValue(error.message || '网络错误');
    }
  }
);

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    logout: (state) => {
      console.log('🚪 用户登出，清除状态');
      state.user = null;
      state.token = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      state.error = null;
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    },
    clearError: (state) => {
      state.error = null;
    },
    setUser: (state, action: PayloadAction<User>) => {
      console.log('👤 设置用户信息:', action.payload);
      state.user = action.payload;
      state.isAuthenticated = true;
      localStorage.setItem('user', JSON.stringify(action.payload));
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginAsync.pending, (state) => {
        console.log('⏳ 登录请求开始');
        state.loading = true;
        state.error = null;
      })
      .addCase(loginAsync.fulfilled, (state, action) => {
        console.log('✅ 登录成功，更新状态:', {
          user: action.payload.user,
          hasToken: !!action.payload.token,
          hasRefreshToken: !!action.payload.refreshToken,
          isAuthenticated: true
        });
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.refreshToken = action.payload.refreshToken;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginAsync.rejected, (state, action) => {
        console.log('❌ 登录失败:', action.payload);
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { logout, clearError, setUser } = userSlice.actions;
export default userSlice.reducer;
