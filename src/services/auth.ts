import axiosInstance from './axios';

type LoginRequest = {
  username: string;
  password: string;
};

type LoginSuccessResponse = {
  success: boolean;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
    user: {
      id: number;
      username: string;
      role: 'admin' | 'user';
    };
  };
};

type RefreshTokenResponse = {
  success: boolean;
  message: string;
  data: {
    token: string;
  };
};

type LogoutResponse = {
  success: boolean;
  message: string;
};

export async function loginUser(params: LoginRequest): Promise<LoginSuccessResponse> {
  console.log('🔍 Auth服务登录请求:', {
    username: params.username,
    password: params.password ? '***' : 'undefined',
    usernameLength: params.username?.length,
    passwordLength: params.password?.length,
    usernameTrimmed: params.username?.trim(),
    passwordTrimmed: params.password?.trim(),
    usernameTrimmedLength: params.username?.trim()?.length,
    passwordTrimmedLength: params.password?.trim()?.length
  });
  
  try {
    // 发送真实的 POST 请求到后端
    const response = await axiosInstance.post<LoginSuccessResponse>('/api/auth/login', params);
    console.log('✅ Auth服务登录成功:', {
      success: response.data.success,
      message: response.data.message,
      hasAccessToken: !!response.data.data?.accessToken,
      hasRefreshToken: !!response.data.data?.refreshToken,
      hasUser: !!response.data.data?.user
    });
    return response.data;
  } catch (error: any) {
    console.error('❌ Auth服务登录失败:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      config: {
        url: error.config?.url,
        method: error.config?.method,
        headers: error.config?.headers
      }
    });
    throw new Error(error.response?.data?.error || '登录失败，请检查网络连接');
  }
}

// 刷新令牌
export async function refreshToken(): Promise<RefreshTokenResponse> {
  try {
    const response = await axiosInstance.post<RefreshTokenResponse>('/api/auth/refresh');
    console.log('✅ 令牌刷新成功');
    return response.data;
  } catch (error: any) {
    console.error('❌ 令牌刷新失败:', error);
    throw new Error(error.response?.data?.error || '令牌刷新失败');
  }
}

// 登出
export async function logoutUser(): Promise<LogoutResponse> {
  try {
    const response = await axiosInstance.post<LogoutResponse>('/api/auth/logout');
    console.log('✅ 登出成功');
    return response.data;
  } catch (error: any) {
    console.error('❌ 登出失败:', error);
    throw new Error(error.response?.data?.error || '登出失败');
  }
}


