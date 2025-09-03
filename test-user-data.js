const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testUserData() {
  console.log('🧪 开始测试用户数据接口...\n');

  try {
    // 1. 登录获取token
    console.log('1️⃣ 登录获取token...');
    const loginResponse = await axios.post(`${BASE_URL}/api/auth/login`, {
      username: 'admin@example.com',
      password: 'admin123'
    });

    const token = loginResponse.data.data.token;
    console.log('✅ 登录成功，获取到token');

    // 2. 测试健康数据列表
    console.log('\n2️⃣ 测试健康数据列表...');
    try {
      const healthDataResponse = await axios.get(`${BASE_URL}/api/health-data`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ 健康数据列表获取成功:', {
        count: healthDataResponse.data.data?.length || 0,
        data: healthDataResponse.data.data?.slice(0, 3) // 只显示前3条
      });
    } catch (error) {
      console.log('❌ 健康数据列表获取失败:', {
        status: error.response?.status,
        error: error.response?.data?.error
      });
    }

    // 3. 测试健康数据类型
    console.log('\n3️⃣ 测试健康数据类型...');
    try {
      const typesResponse = await axios.get(`${BASE_URL}/api/health-data/types`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ 健康数据类型获取成功:', {
        types: typesResponse.data.data
      });
    } catch (error) {
      console.log('❌ 健康数据类型获取失败:', {
        status: error.response?.status,
        error: error.response?.data?.error
      });
    }

    // 4. 测试大屏汇总数据
    console.log('\n4️⃣ 测试大屏汇总数据...');
    try {
      const dashboardResponse = await axios.get(`${BASE_URL}/api/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ 大屏汇总数据获取成功:', {
        hasData: !!dashboardResponse.data.data,
        dataKeys: dashboardResponse.data.data ? Object.keys(dashboardResponse.data.data) : []
      });
    } catch (error) {
      console.log('❌ 大屏汇总数据获取失败:', {
        status: error.response?.status,
        error: error.response?.data?.error
      });
    }

    // 5. 测试统计数据
    console.log('\n5️⃣ 测试统计数据...');
    try {
      const statisticsResponse = await axios.get(`${BASE_URL}/api/statistics`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ 统计数据获取成功:', {
        hasData: !!statisticsResponse.data.data,
        dataKeys: statisticsResponse.data.data ? Object.keys(statisticsResponse.data.data) : []
      });
    } catch (error) {
      console.log('❌ 统计数据获取失败:', {
        status: error.response?.status,
        error: error.response?.data?.error
      });
    }

    // 6. 测试登出
    console.log('\n6️⃣ 测试登出...');
    try {
      await axios.post(`${BASE_URL}/api/auth/logout`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ 登出成功');
    } catch (error) {
      console.log('❌ 登出失败:', {
        status: error.response?.status,
        error: error.response?.data?.error
      });
    }

  } catch (error) {
    console.log('❌ 测试失败:', {
      message: error.message,
      status: error.response?.status,
      error: error.response?.data?.error
    });
  }

  console.log('\n🎉 用户数据接口测试完成！');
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
  await testUserData();
}

// 运行测试
main().catch(console.error);
