import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAppSelector } from '../store/hooks';
import Navigation from '../components/Navigation';
import { toast } from 'react-hot-toast';
import { loadSichuanMap } from '../utils/mapLoader';
import { useDashboardData } from '../hooks/useDashboardData';
import OptimizedChart, { 
  OptimizedPieChart,
  OptimizedBarChart,
  OptimizedMapChart,
  useChartPerformance
} from '../components/OptimizedChart';
import {
  generatePieChartOption,
  generateBarChartOption,
  generatePolarChartOption,
  generateMapChartOption
} from '../utils/chartOptions';
import { WebSocketStatus } from '../hooks/useWebSocket';

const AdminDashboard: React.FC = () => {
  const { user, isAuthenticated } = useAppSelector((state) => state.user);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState(false);
  
  // 实时数据管理
  const {
    data: dashboardData,
    loading,
    error: dataError,
    wsStatus,
    isConnected,
    reconnect,
    refresh,
    pendingUpdates,
    flushUpdates,
    debugInfo
  } = useDashboardData({
    enableRealtime: true,
    batchUpdateDelay: 200,
    maxBatchSize: 20
  });

  // 测试已完成，问题已定位到useAuthWebSocket
  
  // 图表性能监控
  const { onChartReady: onPieChartReady } = useChartPerformance('RegionUsers');
  const { onChartReady: onAgeChartReady } = useChartPerformance('AgeRisk');
  const { onChartReady: onRegionChartReady } = useChartPerformance('RegionRisk');
  const { onChartReady: onPolarChartReady } = useChartPerformance('RiskDistribution');
  const { onChartReady: onMapChartReady } = useChartPerformance('SichuanMap');

  // 调试信息 - 减少日志输出频率
  useEffect(() => {
    console.log('AdminDashboard Debug:', {
      user: user?.username,
      isAuthenticated,
      mapLoaded,
      mapError,
      wsStatus,
      isConnected
    });
  }, [user?.username, isAuthenticated, mapLoaded, mapError, wsStatus, isConnected]);

  // 检查用户认证状态
  if (!isAuthenticated || !user) {
    console.log('AdminDashboard: 用户未认证或信息不完整');
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        color: '#fff',
        fontSize: '18px'
      }}>
        正在加载用户信息...
      </div>
    );
  }

  // 检查用户角色
  if (user.role !== 'admin') {
    console.log('AdminDashboard: 用户角色不是管理员');
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        color: '#fff',
        fontSize: '18px'
      }}>
        权限不足，需要管理员权限
      </div>
    );
  }

  // 加载四川地图
  useEffect(() => {
    let isComponentMounted = true;
    
    const loadMap = async () => {
      try {
        console.log('开始加载四川地图数据...');
        setMapError(false);
        
        await loadSichuanMap();
        
        if (isComponentMounted) {
          console.log('四川地图数据加载成功');
          setMapLoaded(true);
          setMapError(false);
          toast.success('地图数据加载成功');
        }
      } catch (error) {
        console.error('地图数据加载失败:', error);
        
        if (isComponentMounted) {
          setMapLoaded(true);
          setMapError(true);
          toast.error('地图数据加载失败，显示备选图表');
        }
      }
    };
    
    // 延迟100ms加载，确保组件完全挂载
    const timer = setTimeout(loadMap, 100);
    
    return () => {
      isComponentMounted = false;
      clearTimeout(timer);
    };
  }, []);

  // 刷新数据
  const handleRefresh = useCallback(() => {
    if (isConnected) {
      // 如果连接正常，请求刷新数据
      refresh();
      flushUpdates();
      toast.success('数据刷新请求已发送');
    } else {
      // 如果连接断开，只更新本地显示的时间，不显示过多提示
      // 因为实际数据没有更新，所以只是让用户知道点击了刷新
      toast('数据连接断开，显示本地缓存数据', {
        icon: '⚠️',
        duration: 2000
      });
    }
  }, [isConnected, refresh, flushUpdates]);
  
  // WebSocket状态监控 - 简化提示，避免干扰用户
  const [hasShownConnectedToast, setHasShownConnectedToast] = useState(false);
  
  useEffect(() => {
    console.log('WebSocket状态变化:', wsStatus, 'isConnected:', isConnected);
    
    switch (wsStatus) {
      case 'connected':
        // 只有在真正连接成功且没有显示过连接成功提示时才显示
        if (isConnected && !hasShownConnectedToast) {
          // 延迟一下确保连接稳定
          const timer = setTimeout(() => {
            if (isConnected) {
              toast.success('实时数据已连接', { duration: 2000 });
              setHasShownConnectedToast(true);
            }
          }, 1000);
          
          return () => clearTimeout(timer);
        }
        break;
      case 'disconnected':
      case 'error':
        // 连接断开时重置提示状态
        setHasShownConnectedToast(false);
        console.log('WebSocket连接状态:', wsStatus);
        break;
      case 'reconnecting':
        console.log('WebSocket正在重连...');
        break;
    }
  }, [wsStatus, isConnected, hasShownConnectedToast]);

  // 总览数据 - 使用实时数据或默认数据
  const overviewData = useMemo(() => {
    if (dashboardData?.overview) {
      // 有实时数据时，显示实时数据和服务器时间
      const data = dashboardData.overview;
      return [
        { id: 'total_users', label: '总用户数', value: data.total_users.toLocaleString(), unit: '人' },
        { id: 'total_regions', label: '覆盖地区', value: data.total_regions.toString(), unit: '个' },
        { id: 'high_risk_users', label: '高风险用户', value: data.high_risk_users.toLocaleString(), unit: '人' },
        { id: 'avg_risk_score', label: '平均风险评分', value: `${data.avg_risk_score}%`, unit: '' },
        { 
          id: 'update_time', 
          label: isConnected ? '实时更新' : '最后更新', 
          value: new Date(data.update_time).toLocaleString(), 
          unit: '' 
        }
      ];
    }
    
    // 默认数据（当实时数据不可用时）
    const currentTime = new Date().toLocaleString();
    return [
      { id: 'total_users', label: '总用户数', value: '25,600', unit: '人' },
      { id: 'total_regions', label: '覆盖地区', value: '21', unit: '个' },
      { id: 'high_risk_users', label: '高风险用户', value: '5,870', unit: '人' },
      { id: 'avg_risk_score', label: '平均风险评分', value: '68%', unit: '' },
      { 
        id: 'update_time', 
        label: '页面加载', 
        value: currentTime, 
        unit: '' 
      }
    ];
  }, [dashboardData?.overview, isConnected]);

  // 图表配置 - 使用实时数据生成
  const regionUsersOption = useMemo(() => {
    const data = dashboardData?.region_users || [
      { name: '成都市', value: 4560, percentage: 0 },
      { name: '绵阳市', value: 3240, percentage: 0 },
      { name: '德阳市', value: 2890, percentage: 0 },
      { name: '南充市', value: 2670, percentage: 0 },
      { name: '其他地区', value: 2340, percentage: 0 }
    ];
    return generatePieChartOption(data, '各地区用户分布');
  }, [dashboardData?.region_users]);

  const ageRiskOption = useMemo(() => {
    const data = dashboardData?.age_risk || [
      { age_group: '18-30岁', low_risk: 1200, medium_risk: 800, high_risk: 400 },
      { age_group: '31-40岁', low_risk: 980, medium_risk: 1200, high_risk: 600 },
      { age_group: '41-50岁', low_risk: 850, medium_risk: 1100, high_risk: 800 },
      { age_group: '51-60岁', low_risk: 720, medium_risk: 950, high_risk: 1000 },
      { age_group: '60岁以上', low_risk: 650, medium_risk: 800, high_risk: 1200 }
    ];
    return generateBarChartOption(data, '年龄风险分布', 'age');
  }, [dashboardData?.age_risk]);

  const regionRiskOption = useMemo(() => {
    const data = dashboardData?.region_risk || [
      { region: '成都', low_risk: 1800, medium_risk: 1500, high_risk: 1200 },
      { region: '绵阳', low_risk: 1200, medium_risk: 1100, high_risk: 900 },
      { region: '德阳', low_risk: 1000, medium_risk: 900, high_risk: 800 },
      { region: '南充', low_risk: 800, medium_risk: 700, high_risk: 600 },
      { region: '其他', low_risk: 600, medium_risk: 500, high_risk: 400 }
    ];
    return generateBarChartOption(data, '地区风险分布', 'region');
  }, [dashboardData?.region_risk]);

  const riskDistributionOption = useMemo(() => {
    const data = dashboardData?.region_risk || [
      { region: '成都', low_risk: 1800, medium_risk: 1500, high_risk: 1200 },
      { region: '绵阳', low_risk: 1200, medium_risk: 1100, high_risk: 900 },
      { region: '德阳', low_risk: 1000, medium_risk: 900, high_risk: 800 },
      { region: '南充', low_risk: 800, medium_risk: 700, high_risk: 600 },
      { region: '其他', low_risk: 600, medium_risk: 500, high_risk: 400 }
    ];
    return generatePolarChartOption(data, '风险评分分布');
  }, [dashboardData?.region_risk]);

  // 四川地图配置 - 根据加载状态返回不同配置
  const getSichuanMapOption = useMemo(() => {
    const mapData = dashboardData?.map_data || [
      { name: '成都市', value: 85, high_risk_count: 1200, hypertension_rate: 0.25, diabetes_rate: 0.12, total_users: 4560 },
      { name: '绵阳市', value: 72, high_risk_count: 900, hypertension_rate: 0.22, diabetes_rate: 0.10, total_users: 3240 },
      { name: '德阳市', value: 68, high_risk_count: 800, hypertension_rate: 0.20, diabetes_rate: 0.09, total_users: 2890 },
      { name: '南充市', value: 65, high_risk_count: 600, hypertension_rate: 0.18, diabetes_rate: 0.08, total_users: 2670 },
      { name: '宜宾市', value: 62, high_risk_count: 500, hypertension_rate: 0.16, diabetes_rate: 0.07, total_users: 2340 },
      { name: '泸州市', value: 58, high_risk_count: 450, hypertension_rate: 0.15, diabetes_rate: 0.06, total_users: 2100 },
      { name: '达州市', value: 75, high_risk_count: 800, hypertension_rate: 0.23, diabetes_rate: 0.11, total_users: 1980 },
      { name: '内江市', value: 55, high_risk_count: 400, hypertension_rate: 0.14, diabetes_rate: 0.05, total_users: 1850 },
      { name: '乐山市', value: 52, high_risk_count: 380, hypertension_rate: 0.13, diabetes_rate: 0.05, total_users: 1720 },
      { name: '自贡市', value: 48, high_risk_count: 350, hypertension_rate: 0.12, diabetes_rate: 0.04, total_users: 1590 },
      { name: '广元市', value: 45, high_risk_count: 320, hypertension_rate: 0.11, diabetes_rate: 0.04, total_users: 1460 },
      { name: '遂宁市', value: 42, high_risk_count: 300, hypertension_rate: 0.10, diabetes_rate: 0.03, total_users: 1330 },
      { name: '广安市', value: 38, high_risk_count: 280, hypertension_rate: 0.09, diabetes_rate: 0.03, total_users: 1200 },
      { name: '雅安市', value: 35, high_risk_count: 260, hypertension_rate: 0.08, diabetes_rate: 0.02, total_users: 1070 },
      { name: '眉山市', value: 32, high_risk_count: 240, hypertension_rate: 0.07, diabetes_rate: 0.02, total_users: 940 },
      { name: '资阳市', value: 28, high_risk_count: 220, hypertension_rate: 0.06, diabetes_rate: 0.02, total_users: 810 },
      { name: '攀枝花市', value: 25, high_risk_count: 200, hypertension_rate: 0.05, diabetes_rate: 0.01, total_users: 680 },
      { name: '巴中市', value: 22, high_risk_count: 180, hypertension_rate: 0.04, diabetes_rate: 0.01, total_users: 550 },
      { name: '甘孜藏族自治州', value: 18, high_risk_count: 160, hypertension_rate: 0.03, diabetes_rate: 0.01, total_users: 420 },
      { name: '凉山彝族自治州', value: 15, high_risk_count: 140, hypertension_rate: 0.02, diabetes_rate: 0.01, total_users: 290 },
      { name: '阿坝藏族羌族自治州', value: 12, high_risk_count: 120, hypertension_rate: 0.01, diabetes_rate: 0.01, total_users: 160 }
    ];
    
    const option = generateMapChartOption(mapData, mapLoaded, mapError);
    console.log('📊 地图配置选项:', option);
    console.log('🗺️ 地图状态:', { mapLoaded, mapError, dataLength: mapData?.length });
    return option;
  }, [dashboardData?.map_data, mapLoaded, mapError]);
  console.log('🗺️ 地图数据:', dashboardData?.map_data);
  
  // 原来的地图配置函数，现在不再需要
  const getSichuanMapOption_old = () => {
    if (mapLoaded && !mapError) {
      // 地图加载成功，使用地图配置
      return {
        tooltip: {
          trigger: 'item',
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          borderColor: '#2C58A6',
          borderWidth: 1,
          textStyle: { color: '#fff' },
          formatter: function (params: any) {
            const d = params.data || {};
            return `
              <div style="padding: 8px;">
                <div style="font-weight: bold; color: #00e5ff; margin-bottom: 5px;">${params.name}</div>
                <div>健康风险评分：<span style="color: #ffa500;">${d.value || '无数据'}</span></div>
                <div>高风险人数：<span style="color: #ff4d4f;">${d.high_risk_count || 0}</span> 人</div>
                <div>高血压率：<span style="color: #ff7043;">${(d.hypertension_rate * 100 || 0).toFixed(1)}%</span></div>
                <div>糖尿病率：<span style="color: #ff9800;">${(d.diabetes_rate * 100 || 0).toFixed(1)}%</span></div>
                <div>总用户数：<span style="color: #4caf50;">${d.total_users || 0}</span> 人</div>
              </div>
            `;
          }
        },
        visualMap: {
          type: 'continuous',
          min: 0,
          max: 100,
          left: 'left',
          top: 'bottom',
          text: ['高风险', '低风险'],
          inRange: {
            color: ['#50a3ba', '#eac736', '#d94e5d']
          },
          calculable: true,
          textStyle: { color: '#fff' },
          itemWidth: 15,
          itemHeight: 100,
          borderColor: '#2C58A6',
          borderWidth: 1,
          backgroundColor: 'rgba(44, 88, 166, 0.1)'
        },
        geo: {
          map: 'sichuan',
          roam: true,
          zoom: 1.2,
          center: [104.066, 30.657], // 使用成都作为中心点
          scaleLimit: {
            min: 0.8,
            max: 5.0
          },
          label: {
            show: true,
            color: '#fff',
            fontSize: 10,
            fontWeight: 'bold',
            textShadowColor: 'rgba(0, 0, 0, 1)',
            textShadowOffsetX: 1,
            textShadowOffsetY: 1,
            textShadowBlur: 3
          },
          itemStyle: {
            areaColor: 'rgba(19, 54, 107, 0.6)',
            borderColor: '#00e5ff',
            borderWidth: 1,
            shadowColor: 'rgba(0, 229, 255, 0.3)',
            shadowOffsetX: 0,
            shadowOffsetY: 0,
            shadowBlur: 10
          },
          emphasis: {
            label: {
              show: true,
              color: '#fff',
              fontSize: 12,
              fontWeight: 'bold'
            },
            itemStyle: {
              areaColor: 'rgba(0, 229, 255, 0.4)',
              borderColor: '#fff',
              borderWidth: 2,
              shadowColor: 'rgba(255, 255, 255, 0.6)',
              shadowOffsetX: 0,
              shadowOffsetY: 0,
              shadowBlur: 20
            }
          }
        },
        series: [
          {
            name: '健康风险评分',
            type: 'map',
            map: 'sichuan',
            geoIndex: 0,
            data: [
              { name: '成都市', value: 85, high_risk_count: 1200, hypertension_rate: 0.25, diabetes_rate: 0.12, total_users: 4560 },
              { name: '绵阳市', value: 72, high_risk_count: 900, hypertension_rate: 0.22, diabetes_rate: 0.10, total_users: 3240 },
              { name: '德阳市', value: 68, high_risk_count: 800, hypertension_rate: 0.20, diabetes_rate: 0.09, total_users: 2890 },
              { name: '南充市', value: 65, high_risk_count: 600, hypertension_rate: 0.18, diabetes_rate: 0.08, total_users: 2670 },
              { name: '宜宾市', value: 62, high_risk_count: 500, hypertension_rate: 0.16, diabetes_rate: 0.07, total_users: 2340 },
              { name: '泸州市', value: 58, high_risk_count: 450, hypertension_rate: 0.15, diabetes_rate: 0.06, total_users: 2100 },
              { name: '达州市', value: 75, high_risk_count: 800, hypertension_rate: 0.23, diabetes_rate: 0.11, total_users: 1980 },
              { name: '内江市', value: 55, high_risk_count: 400, hypertension_rate: 0.14, diabetes_rate: 0.05, total_users: 1850 },
              { name: '乐山市', value: 52, high_risk_count: 380, hypertension_rate: 0.13, diabetes_rate: 0.05, total_users: 1720 },
              { name: '自贡市', value: 48, high_risk_count: 350, hypertension_rate: 0.12, diabetes_rate: 0.04, total_users: 1590 },
              { name: '广元市', value: 45, high_risk_count: 320, hypertension_rate: 0.11, diabetes_rate: 0.04, total_users: 1460 },
              { name: '遂宁市', value: 42, high_risk_count: 300, hypertension_rate: 0.10, diabetes_rate: 0.03, total_users: 1330 },
              { name: '广安市', value: 38, high_risk_count: 280, hypertension_rate: 0.09, diabetes_rate: 0.03, total_users: 1200 },
              { name: '雅安市', value: 35, high_risk_count: 260, hypertension_rate: 0.08, diabetes_rate: 0.02, total_users: 1070 },
              { name: '眉山市', value: 32, high_risk_count: 240, hypertension_rate: 0.07, diabetes_rate: 0.02, total_users: 940 },
              { name: '资阳市', value: 28, high_risk_count: 220, hypertension_rate: 0.06, diabetes_rate: 0.02, total_users: 810 },
              { name: '攀枝花市', value: 25, high_risk_count: 200, hypertension_rate: 0.05, diabetes_rate: 0.01, total_users: 680 },
              { name: '巴中市', value: 22, high_risk_count: 180, hypertension_rate: 0.04, diabetes_rate: 0.01, total_users: 550 },
              { name: '甘孜藏族自治州', value: 18, high_risk_count: 160, hypertension_rate: 0.03, diabetes_rate: 0.01, total_users: 420 },
              { name: '凉山彝族自治州', value: 15, high_risk_count: 140, hypertension_rate: 0.02, diabetes_rate: 0.01, total_users: 290 },
              { name: '阿坝藏族羌族自治州', value: 12, high_risk_count: 120, hypertension_rate: 0.01, diabetes_rate: 0.01, total_users: 160 }
            ]
          }
        ]
      };
    } else {
      // 地图加载失败或未加载，使用柱状图备选方案
      return {
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '15%',
          top: '15%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: ['成都', '绵阳', '南充', '德阳', '宜宾', '泸州', '达州', '内江', '乐山', '自贡'],
          axisLabel: { 
            color: '#fff',
            rotate: 45,
            fontSize: 10
          }
        },
        yAxis: {
          type: 'value',
          name: '风险评分',
          axisLabel: { color: '#fff' },
          nameTextStyle: { color: '#fff' }
        },
        series: [
          {
            type: 'bar',
            data: [8.5, 7.2, 7.9, 6.8, 6.5, 7.1, 8.2, 6.9, 7.5, 6.3],
            itemStyle: {
              color: function(params: any) {
                const value = params.data;
                if (value >= 8) return '#ff4d4f';
                if (value >= 7) return '#faad14';
                return '#52c41a';
              }
            },
            label: {
              show: true,
              position: 'top',
              color: '#fff'
            }
          }
        ]
      };
    }
  };

  // 排行榜数据 - 使用实时数据或默认数据
  const rankingData = useMemo(() => {
    if (dashboardData?.rankings) {
      return dashboardData.rankings;
    }
    
    // 默认排行榜数据
    return [
      {
        title: '高风险人数排行',
        type: 'high_risk_count' as const,
        data: [
          { name: '成都市', value: 456, rank: 1 },
          { name: '绵阳市', value: 234, rank: 2 },
          { name: '南充市', value: 189, rank: 3 },
          { name: '德阳市', value: 156, rank: 4 },
          { name: '宜宾市', value: 123, rank: 5 }
        ]
      },
      {
        title: '高血压率排行',
        type: 'hypertension_rate' as const,
        data: [
          { name: '成都市', value: '18.5%', rank: 1 },
          { name: '南充市', value: '16.2%', rank: 2 },
          { name: '绵阳市', value: '15.8%', rank: 3 },
          { name: '德阳市', value: '14.3%', rank: 4 },
          { name: '宜宾市', value: '13.7%', rank: 5 }
        ]
      },
      {
        title: '糖尿病率排行',
        type: 'diabetes_rate' as const,
        data: [
          { name: '成都市', value: '12.3%', rank: 1 },
          { name: '绵阳市', value: '11.8%', rank: 2 },
          { name: '南充市', value: '10.9%', rank: 3 },
          { name: '德阳市', value: '9.7%', rank: 4 },
          { name: '宜宾市', value: '9.2%', rank: 5 }
        ]
      },
      {
        title: '综合风险评分',
        type: 'risk_score' as const,
        data: [
          { name: '成都市', value: '8.5', rank: 1 },
          { name: '南充市', value: '7.9', rank: 2 },
          { name: '绵阳市', value: '7.2', rank: 3 },
          { name: '德阳市', value: '6.8', rank: 4 },
          { name: '宜宾市', value: '6.5', rank: 5 }
        ]
      }
    ];
  }, [dashboardData?.rankings]);

  return (
    <div style={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0c1426 0%, #1a2332 50%, #0c1426 100%)',
      color: '#fff'
    }}>
      <Navigation isDashboard={true} />
      
      {/* 顶部提示条 */}
      <div style={{
        position: 'fixed',
        top: '2px',
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'rgba(0, 229, 255, 0.1)',
        color: '#00e5ff',
        padding: '2px 12px',
        borderRadius: '0 0 8px 8px',
        fontSize: '12px',
        zIndex: 999,
        opacity: 0.7,
        transition: 'opacity 0.3s',
        border: '1px solid rgba(0, 229, 255, 0.2)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'center',
        gap: '10px'
      }}
      onMouseEnter={(e) => e.currentTarget.style.opacity = '0.3'}
      onMouseLeave={(e) => e.currentTarget.style.opacity = '0.7'}
      >
        <span>🖱️ 悬浮至顶部显示导航栏</span>
        <span style={{ 
          opacity: 0.7,
          borderLeft: '1px solid rgba(0, 229, 255, 0.3)',
          paddingLeft: '10px'
        }}>
          {isConnected ? '🟢 实时数据已连接' : '🔴 数据连接断开'}
        </span>
        {pendingUpdates > 0 && (
          <span style={{ 
            opacity: 0.8,
            background: 'rgba(255, 165, 0, 0.2)',
            padding: '1px 6px',
            borderRadius: '10px',
            fontSize: '10px'
          }}>
            待更新: {pendingUpdates}
          </span>
        )}
        <span style={{ 
          opacity: 0.6,
          borderLeft: '1px solid rgba(0, 229, 255, 0.3)',
          paddingLeft: '10px',
          fontSize: '10px'
        }}>
          消息: {debugInfo.messageCount} | 最后: {debugInfo.lastMessageType || '无'}
        </span>
      </div>
      
      <div style={{ 
        height: '100vh', // 使用全屏高度
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        paddingTop: '10px' // 为顶部触发区域留出空间
      }}>
        {/* 总览数据区域 */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-around',
          alignItems: 'center',
          width: 'calc(100% - 40px)',
          margin: '20px',
          height: '80px',
          background: 'rgba(44, 88, 166, 0.1)',
          border: '1px solid #2C58A6',
          borderRadius: '10px',
          boxShadow: '0 0 15px rgba(44, 88, 166, 0.3)',
          backdropFilter: 'blur(5px)',
          flexShrink: 0
        }}>
          {overviewData.map((item, index) => (
            <div
              key={item.id}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                flex: 1,
                height: '100%',
                position: 'relative'
              }}
            >
              {index < overviewData.length - 1 && (
                <div style={{
                  position: 'absolute',
                  right: 0,
                  top: '20%',
                  height: '60%',
                  width: '1px',
                  background: 'linear-gradient(to bottom, transparent, #2C58A6, transparent)'
                }} />
              )}
              {/* 数值部分：根据是否更新时间调整样式 */}
              <div style={{
                fontSize: item.id === 'update_time' ? '16px' : '28px',
                fontWeight: 'bold',
                color: '#00e5ff',
                textShadow: '0 0 10px rgba(0, 229, 255, 0.5)',
                marginBottom: '5px',
                fontFamily: 'Arial, sans-serif',
                textAlign: 'center',
                lineHeight: item.id === 'update_time' ? '20px' : 'normal',
                whiteSpace: 'pre-wrap'
              }}>
                {item.value}
              </div>

              {/* 标签部分 */}
              <div style={{
                fontSize: '14px',
                color: '#fff',
                fontWeight: '500'
              }}>
                {item.label}
              </div>

              {/* 单位（更新时间没有单位时不会渲染） */}
              {item.unit && (
                <div style={{
                  fontSize: '12px',
                  color: '#ccc'
                }}>
                  {item.unit}
                </div>
              )}
            </div>
          ))}
          
          {/* 刷新按钮 */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1,
              height: '100%',
              position: 'relative'
            }}
          >
            <div
              onClick={handleRefresh}
              style={{
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                padding: '8px',
                borderRadius: '50%',
                background: 'rgba(44, 88, 166, 0.2)',
                border: '1px solid #2C58A6',
                fontSize: '24px'
              }}
              title="刷新数据"
            >
              🔄
            </div>
            <div style={{
              fontSize: '14px',
              color: '#fff',
              fontWeight: '500',
              marginTop: '5px'
            }}>
              刷新数据
            </div>
          </div>
        </div>

        {/* 主数据区域 */}
        <div style={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'stretch',
          width: 'calc(100% - 40px)',
          margin: '0 20px 20px 20px',
          height: 'calc(100vh - 370px)', // 为排行榜区域让出更多空间
          flex: 1,
          minHeight: 0
        }}>
          {/* 左侧 (24%) */}
          <div style={{
            width: '24%',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
          }}>
            <div style={{
              width: '100%',
              height: '280px',
              boxSizing: 'border-box',
              border: '1px solid #2C58A6',
              position: 'relative',
              boxShadow: '0 0 10px #2C58A6',
              borderRadius: '8px',
              background: 'rgba(44, 88, 166, 0.05)'
            }}>
              <div style={{
                width: '245px',
                height: '35px',
                lineHeight: '33px',
                backgroundColor: '#2C58A6',
                borderRadius: '18px',
                position: 'absolute',
                top: '-17px',
                left: '50%',
                transform: 'translateX(-50%)',
                color: '#fff',
                fontSize: '18px',
                fontWeight: '600',
                zIndex: 1000,
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                📊 各地区用户分布
              </div>
              <OptimizedPieChart
                title="📊 各地区用户分布"
                option={regionUsersOption}
                isLoading={false}
                hasError={false}
                isEmpty={!regionUsersOption}
                onRetry={() => refresh()}
                onChartReady={onPieChartReady}
                style={{ height: '100%', width: '100%', border: 'none' }}
              />
            </div>
            
            <div style={{
              width: '100%',
              height: '280px',
              boxSizing: 'border-box',
              border: '1px solid #2C58A6',
              position: 'relative',
              boxShadow: '0 0 10px #2C58A6',
              borderRadius: '8px',
              background: 'rgba(44, 88, 166, 0.05)'
            }}>
              <div style={{
                width: '245px',
                height: '35px',
                lineHeight: '33px',
                backgroundColor: '#2C58A6',
                borderRadius: '18px',
                position: 'absolute',
                top: '-17px',
                left: '50%',
                transform: 'translateX(-50%)',
                color: '#fff',
                fontSize: '18px',
                fontWeight: '600',
                zIndex: 1000,
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                📈 年龄风险分布
              </div>
              <OptimizedBarChart
                title="📈 年龄风险分布"
                option={ageRiskOption}
                isLoading={false}
                hasError={false}
                isEmpty={!ageRiskOption}
                onRetry={() => refresh()}
                onChartReady={onAgeChartReady}
                style={{ height: '100%', width: '100%', border: 'none' }}
              />
            </div>
          </div>

          {/* 中间 (52%) */}
          <div style={{
            width: '52%',
            height: '100%',
            boxSizing: 'border-box',
            border: '1px solid #2C58A6',
            boxShadow: '0px 0px 6px #2C58A6',
            position: 'relative',
            borderRadius: '8px',
            background: 'rgba(44, 88, 166, 0.05)'
          }}>
            <div style={{
              width: '280px',
              height: '35px',
              lineHeight: '33px',
              backgroundColor: '#2C58A6',
              borderRadius: '18px',
              position: 'absolute',
              top: '-17px',
              left: '50%',
              transform: 'translateX(-50%)',
              color: '#fff',
              fontSize: '18px',
              fontWeight: '600',
              zIndex: 1000,
              textAlign: 'center',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              🗺️ 四川省健康风险分布图
            </div>
            {!mapLoaded ? (
              <div style={{
                height: '100%',
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                color: '#00e5ff',
                fontSize: '16px'
              }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  border: '3px solid #2C58A6',
                  borderTop: '3px solid #00e5ff',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite',
                  marginBottom: '15px'
                }} />
                <div>正在加载阿里云DataV地图数据...</div>
                <style dangerouslySetInnerHTML={{
                  __html: `
                    @keyframes spin {
                      0% { transform: rotate(0deg); }
                      100% { transform: rotate(360deg); }
                    }
                  `
                }} />
              </div>
            ) : (
              <OptimizedMapChart
                title="🗺️ 四川省健康风险分布图"
                option={getSichuanMapOption}
                isLoading={!mapLoaded}
                hasError={mapError}
                error={mapError ? '地图数据加载失败' : undefined}
                isEmpty={!getSichuanMapOption}
                onRetry={() => {
                  // 重新加载地图
                  setMapLoaded(false);
                  setMapError(false);
                }}
                onChartReady={onMapChartReady}
                onEvents={{
                  'click': (params: any) => {
                    console.log('地图点击事件:', params);
                    if (params.data && params.name) {
                      toast.success(`已选择 ${params.name} - 风险评分: ${params.data.value || '无数据'}`);
                    } else if (params.name) {
                      toast(`点击了 ${params.name}`);
                    }
                  },
                  'mouseover': (params: any) => {
                    console.log('鼠标悬停:', params.name);
                  }
                }}
                style={{ height: '100%', width: '100%', border: 'none' }}
              />
            )}
          </div>

          {/* 右侧 (24%) */}
          <div style={{
            width: '24%',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
          }}>
            <div style={{
              width: '100%',
              height: '280px',
              boxSizing: 'border-box',
              border: '1px solid #2C58A6',
              position: 'relative',
              boxShadow: '0 0 10px #2C58A6',
              borderRadius: '8px',
              background: 'rgba(44, 88, 166, 0.05)'
            }}>
              <div style={{
                width: '180px',
                height: '35px',
                lineHeight: '33px',
                backgroundColor: '#2C58A6',
                borderRadius: '18px',
                position: 'absolute',
                top: '-17px',
                left: '50%',
                transform: 'translateX(-50%)',
                color: '#fff',
                fontSize: '18px',
                fontWeight: '600',
                zIndex: 1000,
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                📊 地区风险分布
              </div>
              <OptimizedBarChart
                title="📊 地区风险分布"
                option={regionRiskOption}
                isLoading={false}
                hasError={false}
                isEmpty={!regionRiskOption}
                onRetry={() => refresh()}
                onChartReady={onRegionChartReady}
                style={{ height: '100%', width: '100%', border: 'none' }}
              />
            </div>
            
            <div style={{
              width: '100%',
              height: '280px',
              boxSizing: 'border-box',
              border: '1px solid #2C58A6',
              position: 'relative',
              boxShadow: '0 0 10px #2C58A6',
              borderRadius: '8px',
              background: 'rgba(44, 88, 166, 0.05)'
            }}>
              <div style={{
                width: '180px',
                height: '35px',
                lineHeight: '33px',
                backgroundColor: '#2C58A6',
                borderRadius: '18px',
                position: 'absolute',
                top: '-17px',
                left: '50%',
                transform: 'translateX(-50%)',
                color: '#fff',
                fontSize: '18px',
                fontWeight: '600',
                zIndex: 1000,
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                📈 风险评分分布
              </div>
              <OptimizedChart
                title="📈 风险评分分布"
                option={riskDistributionOption}
                isLoading={false}
                hasError={false}
                isEmpty={!riskDistributionOption}
                onRetry={() => refresh()}
                onChartReady={onPolarChartReady}
                style={{ height: '100%', width: '100%', border: 'none' }}
              />
            </div>
          </div>
        </div>

        {/* 底部排行榜区域 */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          width: 'calc(100% - 40px)',
          margin: '0 20px 20px 20px',
          height: '160px', // 增加排行榜高度
          flexShrink: 0
        }}>
          {rankingData.map((ranking, index) => (
            <div
              key={index}
              style={{
                width: '24%',
                boxSizing: 'border-box',
                border: '1px solid #2C58A6',
                position: 'relative',
                boxShadow: '0 0 10px #2C58A6',
                borderRadius: '8px',
                background: 'rgba(44, 88, 166, 0.05)',
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              <div style={{
                width: '180px',
                height: '35px',
                lineHeight: '33px',
                backgroundColor: '#2C58A6',
                borderRadius: '18px',
                position: 'absolute',
                top: '-17px',
                left: '50%',
                transform: 'translateX(-50%)',
                color: '#fff',
                fontSize: '16px',
                fontWeight: '600',
                zIndex: 1000,
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                🏆 {ranking.title}
              </div>
              <div style={{
                flex: 1,
                padding: '25px 16px 12px 16px', // 恢复舒适的内边距
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between', // 均匀分布
                overflow: 'hidden'
              }}>
                {ranking.data.map((item, itemIndex) => (
                  <div
                    key={itemIndex}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '3px 0', // 适中的行间距
                      borderBottom: itemIndex < ranking.data.length - 1 ? '1px solid rgba(44, 88, 166, 0.3)' : 'none',
                      minHeight: '20px', // 增加行高
                      flex: 1
                    }}
                  >
                    <span style={{ 
                      color: '#fff',
                      fontSize: '13px', // 适中的字体大小
                      fontWeight: '500',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      maxWidth: '65%'
                    }}>
                      {itemIndex + 1}. {item.name}
                    </span>
                    <span style={{ 
                      color: itemIndex === 0 ? '#ff4d4f' : 
                             itemIndex === 1 ? '#faad14' : 
                             itemIndex === 2 ? '#52c41a' : '#00e5ff',
                      fontWeight: 'bold',
                      fontSize: '13px', // 适中的字体大小
                      whiteSpace: 'nowrap'
                    }}>
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
