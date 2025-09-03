// 前端登录测试脚本
// 这个脚本模拟前端登录请求，帮助调试"邮箱和密码不能为空"的问题

const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testFrontendLogin() {
  console.log('🧪 开始测试前端登录请求...\n');

  // 测试1: 正确的登录信息
  console.log('1️⃣ 测试正确登录信息...');
  try {
    const response = await axios.post(`${BASE_URL}/api/auth/login`, {
      username: 'admin@example.com',
      password: 'admin123'
    });
    console.log('✅ 登录成功:', {
      success: response.data.success,
      message: response.data.message,
      hasToken: !!response.data.data?.token,
      user: response.data.data?.user
    });
  } catch (error) {
    console.log('❌ 登录失败:', {
      status: error.response?.status,
      error: error.response?.data?.error,
      message: error.message
    });
  }
  console.log('');

  // 测试2: 空用户名
  console.log('2️⃣ 测试空用户名...');
  try {
    await axios.post(`${BASE_URL}/api/auth/login`, {
      username: '',
      password: 'admin123'
    });
  } catch (error) {
    console.log('✅ 空用户名被正确拒绝:', {
      status: error.response?.status,
      error: error.response?.data?.error
    });
  }
  console.log('');

  // 测试3: 空密码
  console.log('3️⃣ 测试空密码...');
  try {
    await axios.post(`${BASE_URL}/api/auth/login`, {
      username: 'admin@example.com',
      password: ''
    });
  } catch (error) {
    console.log('✅ 空密码被正确拒绝:', {
      status: error.response?.status,
      error: error.response?.data?.error
    });
  }
  console.log('');

  // 测试4: 只有空格
  console.log('4️⃣ 测试只有空格...');
  try {
    await axios.post(`${BASE_URL}/api/auth/login`, {
      username: '   ',
      password: 'admin123'
    });
  } catch (error) {
    console.log('✅ 空格用户名被正确拒绝:', {
      status: error.response?.status,
      error: error.response?.data?.error
    });
  }
  console.log('');

  // 测试5: undefined 值
  console.log('5️⃣ 测试undefined值...');
  try {
    await axios.post(`${BASE_URL}/api/auth/login`, {
      username: undefined,
      password: 'admin123'
    });
  } catch (error) {
    console.log('✅ undefined用户名被正确拒绝:', {
      status: error.response?.status,
      error: error.response?.data?.error
    });
  }
  console.log('');

  // 测试6: null 值
  console.log('6️⃣ 测试null值...');
  try {
    await axios.post(`${BASE_URL}/api/auth/login`, {
      username: null,
      password: 'admin123'
    });
  } catch (error) {
    console.log('✅ null用户名被正确拒绝:', {
      status: error.response?.status,
      error: error.response?.data?.error
    });
  }
  console.log('');

  console.log('🎉 前端登录测试完成！');
  console.log('');
  console.log('💡 如果看到"邮箱和密码不能为空"的错误，说明后端验证正常工作');
  console.log('💡 如果前端仍然显示这个错误，可能是前端表单验证的问题');
}

// 检查服务器是否运行
async function checkServer() {
  try {
    await axios.get(`${BASE_URL}/health`);
    return true;
  } catch (error) {
    return false;
  }
}

// 主函数
async function main() {
  console.log('🔍 检查后端服务器状态...');
  const isServerRunning = await checkServer();
  
  if (!isServerRunning) {
    console.log('❌ 后端服务器未运行，请先启动后端服务器');
    console.log('');
    console.log('💡 这个测试需要后端服务器运行在 http://localhost:3000');
    console.log('💡 如果你没有后端服务器，可以忽略这个测试');
    console.log('');
    return;
  }
  
  console.log('✅ 后端服务器正在运行，开始测试...\n');
  await testFrontendLogin();
}

// 运行测试
main().catch(console.error);
