import React, { memo, useMemo } from 'react';
import ChartContainer, { ChartContainerProps } from './ChartContainer';

// 图表数据比较函数
const areChartPropsEqual = (
  prevProps: OptimizedChartProps, 
  nextProps: OptimizedChartProps
): boolean => {
  // 基础属性比较
  if (
    prevProps.title !== nextProps.title ||
    prevProps.isLoading !== nextProps.isLoading ||
    prevProps.hasError !== nextProps.hasError ||
    prevProps.isEmpty !== nextProps.isEmpty
  ) {
    return false;
  }

  // option 深度比较（简化版）
  if (prevProps.option !== nextProps.option) {
    if (!prevProps.option || !nextProps.option) {
      return false;
    }
    
    // 序列化比较（性能考虑，可以优化为更精确的比较）
    try {
      return JSON.stringify(prevProps.option) === JSON.stringify(nextProps.option);
    } catch {
      return false;
    }
  }

  return true;
};

// 优化的图表属性接口
export interface OptimizedChartProps extends Omit<ChartContainerProps, 'children'> {
  // 数据版本号，用于强制更新
  dataVersion?: number | string;
  // 是否启用深度比较
  enableDeepCompare?: boolean;
}

// 基础图表组件（使用 memo 优化）
const BaseOptimizedChart: React.FC<OptimizedChartProps> = ({
  option,
  title,
  isLoading,
  hasError,
  isEmpty,
  error,
  style,
  onRetry,
  loadingText,
  emptyText,
  errorText,
  retryText,
  opts,
  onChartReady,
  onEvents,
  enableDeepCompare = true
}) => {
  // 使用 useMemo 优化 option 计算
  const memoizedOption = useMemo(() => {
    if (!option || isLoading || hasError || isEmpty) {
      return null;
    }

    // 深拷贝 option 避免引用问题
    try {
      return JSON.parse(JSON.stringify(option));
    } catch {
      return option;
    }
  }, [option, isLoading, hasError, isEmpty]);

  // 使用 useMemo 优化样式计算
  const memoizedStyle = useMemo(() => {
    return {
      ...style
    };
  }, [style]);

  // 使用 useMemo 优化 opts 配置
  const memoizedOpts = useMemo(() => {
    return {
      renderer: 'canvas' as const,
      devicePixelRatio: 2,
      ...opts
    };
  }, [opts]);

  console.log(`渲染图表: ${title}`);

  return (
    <ChartContainer
      title={title}
      option={memoizedOption}
      isLoading={isLoading}
      hasError={hasError}
      isEmpty={isEmpty}
      error={error}
      style={memoizedStyle}
      onRetry={onRetry}
      loadingText={loadingText}
      emptyText={emptyText}
      errorText={errorText}
      retryText={retryText}
      opts={memoizedOpts}
      onChartReady={onChartReady}
      onEvents={onEvents}
    />
  );
};

// 导出优化的图表组件
const OptimizedChart = memo(BaseOptimizedChart, areChartPropsEqual);

OptimizedChart.displayName = 'OptimizedChart';

export default OptimizedChart;

// 专门用于饼图的优化组件
export const OptimizedPieChart = memo<OptimizedChartProps>(({ option, ...props }) => {
  const memoizedOption = useMemo(() => {
    if (!option) return null;

    return {
      ...option,
      // 饼图特殊优化
      animation: false, // 禁用动画提升性能
      series: option.series?.map((series: any) => ({
        ...series,
        animationDuration: 0,
        animationDelay: 0
      }))
    };
  }, [option]);

  return <OptimizedChart {...props} option={memoizedOption} />;
}, areChartPropsEqual);

OptimizedPieChart.displayName = 'OptimizedPieChart';

// 专门用于柱状图的优化组件
export const OptimizedBarChart = memo<OptimizedChartProps>(({ option, ...props }) => {
  const memoizedOption = useMemo(() => {
    if (!option) return null;

    return {
      ...option,
      // 柱状图特殊优化
      animation: true,
      animationDuration: 300, // 减少动画时间
      series: option.series?.map((series: any) => ({
        ...series,
        animationDelay: 0,
        large: true, // 开启大数据优化
        largeThreshold: 200
      }))
    };
  }, [option]);

  return <OptimizedChart {...props} option={memoizedOption} />;
}, areChartPropsEqual);

OptimizedBarChart.displayName = 'OptimizedBarChart';

// 专门用于地图的优化组件
export const OptimizedMapChart = memo<OptimizedChartProps>(({ option, ...props }) => {
  const memoizedOption = useMemo(() => {
    console.log('🎯 OptimizedMapChart 接收到的option:', option);
    console.log('🎯 OptimizedMapChart 接收tooltip:', option?.tooltip);
    console.log('🎯 OptimizedMapChart 接收formatter类型:', typeof option?.tooltip?.formatter);
    
    if (!option) {
      console.log('❌ OptimizedMapChart option为null/undefined');
      return null;
    }

    // 🧪 完全不修改传入的option，直接返回
    console.log('🎯 OptimizedMapChart 直接返回原始option（不做任何修改）');
    return option;
  }, [option]);

  return <OptimizedChart {...props} option={memoizedOption} />;
}, areChartPropsEqual);

OptimizedMapChart.displayName = 'OptimizedMapChart';

// 图表性能监控 Hook
export const useChartPerformance = (chartName: string) => {
  const startTime = useMemo(() => Date.now(), []);
  
  const onChartReady = useMemo(() => () => {
    const endTime = Date.now();
    console.log(`图表 ${chartName} 渲染耗时: ${endTime - startTime}ms`);
  }, [chartName, startTime]);

  return { onChartReady };
};
