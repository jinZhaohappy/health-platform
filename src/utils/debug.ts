// 调试工具函数

export const clearLocalStorage = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('persist:root');
  console.log('本地存储已清除');
};

export const getLocalStorageInfo = () => {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');
  const persist = localStorage.getItem('persist:root');
  
  console.log('本地存储信息:', {
    token: token ? '存在' : '不存在',
    user: user ? '存在' : '不存在',
    persist: persist ? '存在' : '不存在'
  });
  
  if (user) {
    try {
      const userData = JSON.parse(user);
      console.log('用户数据:', userData);
    } catch (error) {
      console.log('用户数据解析失败:', error);
    }
  }
  
  return { token, user, persist };
};

export const resetAppState = () => {
  clearLocalStorage();
  window.location.reload();
};
