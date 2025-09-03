// 图表配置工具函数
import { 
  OverviewData, 
  RegionUserData, 
  AgeRiskData, 
  RegionRiskData, 
  MapRegionData 
} from '../types/dashboard';

// 基础图表样式配置
export const CHART_COLORS = {
  primary: '#00e5ff',
  secondary: '#2C58A6',
  success: '#52c41a',
  warning: '#faad14',
  error: '#ff4d4f',
  info: '#1890ff',
  text: '#fff',
  background: 'rgba(44, 88, 166, 0.05)',
  border: '#2C58A6'
};

export const RISK_COLORS = {
  low: '#5bc0de',
  medium: '#f0ad4e',
  high: '#d9534f'
};

// 通用图表配置
export const getBaseChartConfig = () => ({
  backgroundColor: 'transparent',
  textStyle: {
    color: CHART_COLORS.text
  },
  animation: true,
  animationDuration: 300,
  animationEasing: 'cubicOut'
});

// 饼图配置生成器
export const generatePieChartOption = (
  data: RegionUserData[],
  title?: string
) => {
  if (!data || data.length === 0) {
    return null;
  }

  return {
    ...getBaseChartConfig(),
    tooltip: {
      trigger: 'item',
      formatter: '{b}<br/>用户数：{c} 人 ({d}%)',
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      borderColor: CHART_COLORS.secondary,
      borderWidth: 1,
      textStyle: { color: CHART_COLORS.text }
    },
    series: [{
      type: 'pie',
      radius: ['40%', '65%'],
      center: ['50%', '60%'],
      data: data.map(item => ({
        value: item.value,
        name: item.name
      })),
      label: {
        color: CHART_COLORS.text,
        fontSize: 12,
        formatter: '{b}: {d}%'
      },
      labelLine: {
        length: 10,
        length2: 10,
        lineStyle: { color: CHART_COLORS.primary }
      },
      itemStyle: {
        borderRadius: 4,
        borderColor: '#000',
        borderWidth: 1
      },
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }]
  };
};

// 柱状图配置生成器
export const generateBarChartOption = (
  data: AgeRiskData[] | RegionRiskData[],
  title?: string,
  type: 'age' | 'region' = 'age'
) => {
  if (!data || data.length === 0) {
    return null;
  }

  const categories = data.map(item => 
    type === 'age' ? (item as AgeRiskData).age_group : (item as RegionRiskData).region
  );

  return {
    ...getBaseChartConfig(),
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      borderColor: CHART_COLORS.secondary,
      borderWidth: 1,
      textStyle: { color: CHART_COLORS.text }
    },
    legend: {
      top: '15%',
      data: ['低风险', '中风险', '高风险'],
      textStyle: { color: CHART_COLORS.text }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: type === 'region' ? '10%' : '5%',
      top: '25%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: categories,
      axisLabel: { 
        color: CHART_COLORS.text,
        interval: 0,
        rotate: type === 'region' ? 30 : 0
      },
      axisLine: { lineStyle: { color: CHART_COLORS.text } }
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: CHART_COLORS.text },
      axisLine: { lineStyle: { color: CHART_COLORS.text } },
      splitLine: { lineStyle: { color: '#444' } }
    },
    series: [
      {
        name: '低风险',
        type: 'bar',
        data: data.map(item => item.low_risk),
        itemStyle: { color: RISK_COLORS.low }
      },
      {
        name: '中风险',
        type: 'bar',
        data: data.map(item => item.medium_risk),
        itemStyle: { color: RISK_COLORS.medium }
      },
      {
        name: '高风险',
        type: 'bar',
        data: data.map(item => item.high_risk),
        itemStyle: { color: RISK_COLORS.high }
      }
    ]
  };
};

// 极坐标图配置生成器
export const generatePolarChartOption = (
  data: RegionRiskData[],
  title?: string
) => {
  if (!data || data.length === 0) {
    return null;
  }

  // 计算风险评分（示例算法）
  const riskScores = data.map(item => {
    const total = item.low_risk + item.medium_risk + item.high_risk;
    if (total === 0) return 0;
    return Math.round(
      (item.low_risk * 30 + item.medium_risk * 60 + item.high_risk * 90) / total
    );
  });

  return {
    ...getBaseChartConfig(),
    tooltip: {
      trigger: 'item',
      formatter: function (params: any) {
        return `${params.name}<br/>风险评分：${params.value}`;
      },
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      borderColor: CHART_COLORS.secondary,
      borderWidth: 1,
      textStyle: { color: CHART_COLORS.text }
    },
    angleAxis: {
      type: 'category',
      data: data.map(item => item.region),
      axisLabel: {
        color: CHART_COLORS.text,
        rotate: 45
      },
      axisLine: {
        lineStyle: { color: CHART_COLORS.text }
      }
    },
    radiusAxis: {
      axisLabel: {
        color: CHART_COLORS.text
      },
      splitLine: {
        lineStyle: {
          color: '#444'
        }
      }
    },
    polar: {},
    series: [{
      type: 'bar',
      data: riskScores,
      coordinateSystem: 'polar',
      name: '风险评分',
      itemStyle: {
        color: '#ff7043'
      }
    }],
    legend: {
      show: false
    }
  };
};

// 地图配置生成器
export const generateMapChartOption = (
  data: MapRegionData[],
  mapLoaded: boolean = true,
  mapError: boolean = false
) => {
  if (mapLoaded && !mapError && data && data.length > 0) {
    // 构建自定义tooltip formatter
    const tooltipFormatter = function (params: any) {
      console.log('🔍🔍🔍 地图 Tooltip 触发!!!!! params:', params);
      console.log('🔍🔍🔍 地图 Tooltip data:', params.data);
      console.log('🔍🔍🔍 地图 事件类型:', params.componentType, '系列名:', params.seriesName);
      
      // 添加强制日志，确保能看到
      window.console && window.console.error && window.console.error('🚨🚨🚨 TOOLTIP FORMATTER 被调用了!!!');
      
      const d = params.data || {};
      const result = `
        <div style="padding: 12px; min-width: 220px; max-width: 300px; background: rgba(0,0,0,0.9); border: 2px solid #2C58A6; border-radius: 8px; color: #fff;">
          <div style="font-weight: bold; color: #00e5ff; margin-bottom: 10px; font-size: 16px; border-bottom: 1px solid #00e5ff; padding-bottom: 5px;">${params.name || '未知区域'}</div>
          <div style="margin-bottom: 6px; font-size: 14px;">健康风险评分：<span style="color: #ffa500; font-weight: bold;">${d.value || '无数据'}</span></div>
          <div style="margin-bottom: 6px; font-size: 14px;">高风险人数：<span style="color: #d9534f; font-weight: bold;">${d.high_risk_count || 0}</span> 人</div>
          <div style="margin-bottom: 6px; font-size: 14px;">高血压率：<span style="color: #ff7043; font-weight: bold;">${((d.hypertension_rate || 0) * 100).toFixed(1)}%</span></div>
          <div style="margin-bottom: 6px; font-size: 14px;">糖尿病率：<span style="color: #ff9800; font-weight: bold;">${((d.diabetes_rate || 0) * 100).toFixed(1)}%</span></div>
          <div style="font-size: 14px;">总用户数：<span style="color: #52c41a; font-weight: bold;">${d.total_users || 0}</span> 人</div>
        </div>
      `;
      console.log('🔍🔍🔍 地图 返回的tooltip HTML:', result);
      return result;
    };
    
    // 恢复原始科技感地图配置
    const mapOption = {
      backgroundColor: 'transparent',
      textStyle: {
        color: CHART_COLORS.text
      },
      animation: false,
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        borderColor: '#2C58A6',
        borderWidth: 1,
        textStyle: { color: '#fff' },
        padding: [8, 12],
        formatter: function (params: any) {
          const d = params.data || {};
          return `
            <b>${params.name}</b><br/>
            健康风险评分：${d.value || '无'}<br/>
            高风险人数：${d.high_risk_count || 0}<br/>
            高血压率：${((d.hypertension_rate || 0) * 100).toFixed(1)}%<br/>
            糖尿病率：${((d.diabetes_rate || 0) * 100).toFixed(1)}%<br/>
            总用户数：${d.total_users || 0}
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
        textStyle: { color: CHART_COLORS.text },
        itemWidth: 15,
        itemHeight: 100,
        borderColor: CHART_COLORS.secondary,
        borderWidth: 1,
        backgroundColor: 'rgba(44, 88, 166, 0.1)'
      },
      geo: {
        map: 'sichuan',
        roam: true,
        zoom: 1.1,  // 调小避免遮挡
        label: {
          show: true,
          color: CHART_COLORS.text,
          fontSize: 10,
          fontWeight: 'bold',
          textShadowColor: 'rgba(0, 0, 0, 1)',
          textShadowOffsetX: 1,
          textShadowOffsetY: 1,
          textShadowBlur: 3
        },
        itemStyle: {
          areaColor: 'rgba(19, 54, 107, 0.6)',
          borderColor: CHART_COLORS.primary,
          borderWidth: 1,
          shadowColor: 'rgba(0, 229, 255, 0.3)',
          shadowOffsetX: 0,
          shadowOffsetY: 0,
          shadowBlur: 10
        },
        emphasis: {
          label: {
            show: true,
            color: CHART_COLORS.text,
            fontSize: 12,
            fontWeight: 'bold'
          },
          itemStyle: {
            areaColor: 'rgba(0, 229, 255, 0.4)',
            borderColor: CHART_COLORS.text,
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
          data: data.map(item => ({
            name: item.name,
            value: item.value,
            high_risk_count: item.high_risk_count,
            hypertension_rate: item.hypertension_rate,
            diabetes_rate: item.diabetes_rate,
            total_users: item.total_users
          }))
        }
      ]
    };
    
    console.log('🗺️ 完整地图配置:', mapOption);
    return mapOption;
  } else {
    // 备选柱状图配置
    return {
      ...getBaseChartConfig(),
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        borderColor: CHART_COLORS.secondary,
        borderWidth: 1,
        textStyle: { color: CHART_COLORS.text }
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
        data: data?.slice(0, 10).map(item => item.name.replace('市', '')) || 
              ['成都', '绵阳', '南充', '德阳', '宜宾', '泸州', '达州', '内江', '乐山', '自贡'],
        axisLabel: { 
          color: CHART_COLORS.text,
          rotate: 45,
          fontSize: 10
        }
      },
      yAxis: {
        type: 'value',
        name: '风险评分',
        axisLabel: { color: CHART_COLORS.text },
        nameTextStyle: { color: CHART_COLORS.text }
      },
      series: [
        {
          type: 'bar',
          data: data?.slice(0, 10).map(item => item.value / 10) || 
                [8.5, 7.2, 7.9, 6.8, 6.5, 7.1, 8.2, 6.9, 7.5, 6.3],
          itemStyle: {
            color: function(params: any) {
              const value = params.data;
              if (value >= 8) return RISK_COLORS.high;
              if (value >= 7) return RISK_COLORS.medium;
              return RISK_COLORS.low;
            }
          },
          label: {
            show: true,
            position: 'top',
            color: CHART_COLORS.text
          }
        }
      ]
    };
  }
};
