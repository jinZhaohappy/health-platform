// 用户信息调试工具

export const debugUserInfo = () => {
  console.log('🔍 用户信息调试:');
  
  // 检查localStorage
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  
  console.log('📦 localStorage信息:', {
    hasToken: !!token,
    tokenLength: token?.length,
    hasUserStr: !!userStr,
    userStr: userStr
  });
  
  // 解析用户信息
  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      console.log('👤 解析后的用户信息:', {
        id: user.id,
        username: user.username,
        role: user.role,
        hasUsername: !!user.username,
        usernameType: typeof user.username,
        usernameLength: user.username?.length
      });
    } catch (error) {
      console.error('❌ 解析用户信息失败:', error);
    }
  }
  
  // 检查Redux状态（如果可用）
  if (typeof window !== 'undefined' && (window as any).__REDUX_DEVTOOLS_EXTENSION__) {
    console.log('🔄 Redux DevTools可用');
  }
};

export const clearUserInfo = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  console.log('🧹 已清除用户信息');
};

export const setTestUserInfo = () => {
  const testUser = {
    id: 1,
    username: 'admin@example.com',
    role: 'admin'
  };
  
  localStorage.setItem('user', JSON.stringify(testUser));
  localStorage.setItem('token', 'test-token');
  
  console.log('🧪 已设置测试用户信息:', testUser);
};
