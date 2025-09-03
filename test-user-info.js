// 测试用户信息脚本
console.log('🔍 检查localStorage中的用户信息:');

const token = localStorage.getItem('token');
const userStr = localStorage.getItem('user');

console.log('Token:', token ? '存在' : '不存在');
console.log('User字符串:', userStr);

if (userStr) {
  try {
    const user = JSON.parse(userStr);
    console.log('解析后的用户信息:', user);
    console.log('用户名:', user.username);
    console.log('用户ID:', user.id);
    console.log('用户角色:', user.role);
  } catch (error) {
    console.error('解析用户信息失败:', error);
  }
} else {
  console.log('没有找到用户信息');
}

// 检查Redux状态（如果可用）
if (window.__REDUX_DEVTOOLS_EXTENSION__) {
  console.log('Redux DevTools可用');
}
