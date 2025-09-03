// 登录问题调试脚本
const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function debugLoginIssue() {
  console.log('🔍 开始调试登录问题...\n');

  try {
    // 1. 测试登录接口
    console.log('1️⃣ 测试登录接口...');
    const loginResponse = await axios.post(`${BASE_URL}/api/auth/login`, {
      username: 'admin@example.com',
      password: 'admin123'
    });

    console.log('✅ 登录成功:', {
      success: loginResponse.data.success,
      message: loginResponse.data.message,
      hasToken: !!loginResponse.data.data?.token,
      hasUser: !!loginResponse.data.data?.user,
      user: loginResponse.data.data?.user
    });

    const token = loginResponse.data.data.token;
    const user = loginResponse.data.data.user;

    // 2. 测试大屏数据接口
    console.log('\n2️⃣ 测试大屏数据接口...');
    try {
      const dashboardResponse = await axios.get(`${BASE_URL}/api/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ 大屏数据获取成功:', {
        success: dashboardResponse.data.success,
        hasData: !!dashboardResponse.data.data,
        dataKeys: dashboardResponse.data.data ? Object.keys(dashboardResponse.data.data) : []
      });
    } catch (error) {
      console.log('❌ 大屏数据获取失败:', {
        status: error.response?.status,
        error: error.response?.data?.error,
        message: error.message
      });
    }

    // 3. 测试健康数据接口
    console.log('\n3️⃣ 测试健康数据接口...');
    try {
      const healthDataResponse = await axios.get(`${BASE_URL}/api/health-data`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ 健康数据获取成功:', {
        success: healthDataResponse.data.success,
        hasData: !!healthDataResponse.data.data,
        count: healthDataResponse.data.data?.length || 0
      });
    } catch (error) {
      console.log('❌ 健康数据获取失败:', {
        status: error.response?.status,
        error: error.response?.data?.error,
        message: error.message
      });
    }

    // 4. 测试WebSocket连接
    console.log('\n4️⃣ 测试WebSocket连接...');
    try {
      const WebSocket = require('ws');
      const ws = new WebSocket(`ws://localhost:3000/ws/dashboard?token=${token}`);
      
      ws.on('open', () => {
        console.log('✅ WebSocket连接成功');
        ws.close();
      });
      
      ws.on('error', (error) => {
        console.log('❌ WebSocket连接失败:', error.message);
      });
      
      // 5秒后关闭连接
      setTimeout(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.close();
        }
      }, 5000);
      
    } catch (error) {
      console.log('❌ WebSocket测试失败:', error.message);
    }

    // 5. 测试登出接口
    console.log('\n5️⃣ 测试登出接口...');
    try {
      const logoutResponse = await axios.post(`${BASE_URL}/api/auth/logout`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ 登出成功:', {
        success: logoutResponse.data.success,
        message: logoutResponse.data.message
      });
    } catch (error) {
      console.log('❌ 登出失败:', {
        status: error.response?.status,
        error: error.response?.data?.error,
        message: error.message
      });
    }

  } catch (error) {
    console.log('❌ 调试失败:', {
      message: error.message,
      status: error.response?.status,
      error: error.response?.data?.error
    });
  }

  console.log('\n🎉 调试完成！');
  console.log('\n💡 如果所有接口都正常，问题可能在前端代码中');
  console.log('💡 请检查浏览器控制台的错误信息');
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
  
  console.log('✅ 后端服务器正在运行，开始调试...\n');
  await debugLoginIssue();
}

// 运行调试
main().catch(console.error);
