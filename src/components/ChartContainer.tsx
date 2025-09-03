import React from 'react';
import ReactECharts from 'echarts-for-react';

// 加载状态组件
interface LoadingComponentProps {
  text?: string;
  size?: 'small' | 'medium' | 'large';
}

const LoadingComponent: React.FC<LoadingComponentProps> = ({ 
  text = '正在加载数据...', 
  size = 'medium' 
}) => {
  const sizeMap = {
    small: { spinner: '30px', text: '14px' },
    medium: { spinner: '40px', text: '16px' },
    large: { spinner: '50px', text: '18px' }
  };

  const currentSize = sizeMap[size];

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100%',
      width: '100%',
      color: '#00e5ff',
      fontSize: currentSize.text
    }}>
      <div style={{
        width: currentSize.spinner,
        height: currentSize.spinner,
        border: '3px solid #2C58A6',
        borderTop: '3px solid #00e5ff',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite',
        marginBottom: '15px'
      }} />
      <div>{text}</div>
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `
      }} />
    </div>
  );
};

// 空数据状态组件
interface EmptyDataComponentProps {
  text?: string;
  onRetry?: () => void;
  retryText?: string;
}

const EmptyDataComponent: React.FC<EmptyDataComponentProps> = ({
  text = '暂无数据',
  onRetry,
  retryText = '点击刷新'
}) => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100%',
      width: '100%',
      color: '#ccc',
      fontSize: '16px'
    }}>
      <div style={{
        fontSize: '48px',
        marginBottom: '15px',
        opacity: 0.6
      }}>
        📊
      </div>
      <div style={{ marginBottom: '15px' }}>{text}</div>
      {onRetry && (
        <button
          onClick={onRetry}
          style={{
            background: 'rgba(44, 88, 166, 0.2)',
            border: '1px solid #2C58A6',
            color: '#00e5ff',
            padding: '8px 16px',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(44, 88, 166, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(44, 88, 166, 0.2)';
          }}
        >
          {retryText}
        </button>
      )}
    </div>
  );
};

// 错误状态组件
interface ErrorComponentProps {
  text?: string;
  error?: string | Error;
  onRetry?: () => void;
  retryText?: string;
}

const ErrorComponent: React.FC<ErrorComponentProps> = ({
  text = '数据加载失败',
  error,
  onRetry,
  retryText = '重新加载'
}) => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100%',
      width: '100%',
      color: '#ff4d4f',
      fontSize: '16px'
    }}>
      <div style={{
        fontSize: '48px',
        marginBottom: '15px',
        opacity: 0.8
      }}>
        ⚠️
      </div>
      <div style={{ marginBottom: '10px' }}>{text}</div>
      {error && (
        <div style={{
          fontSize: '12px',
          color: '#ff7875',
          marginBottom: '15px',
          textAlign: 'center',
          maxWidth: '80%',
          wordBreak: 'break-word'
        }}>
          {typeof error === 'string' ? error : error.message}
        </div>
      )}
      {onRetry && (
        <button
          onClick={onRetry}
          style={{
            background: 'rgba(255, 77, 79, 0.2)',
            border: '1px solid #ff4d4f',
            color: '#ff4d4f',
            padding: '8px 16px',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255, 77, 79, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255, 77, 79, 0.2)';
          }}
        >
          {retryText}
        </button>
      )}
    </div>
  );
};

// 图表容器组件
export interface ChartContainerProps {
  title: string;
  isLoading?: boolean;
  hasError?: boolean;
  error?: string | Error;
  isEmpty?: boolean;
  option?: any;
  style?: React.CSSProperties;
  loadingText?: string;
  emptyText?: string;
  errorText?: string;
  retryText?: string;
  onRetry?: () => void;
  children?: React.ReactNode;
  // ECharts 相关属性
  opts?: {
    renderer?: 'canvas' | 'svg';
    devicePixelRatio?: number;
    width?: number | 'auto' | null;
    height?: number | 'auto' | null;
  };
  onChartReady?: () => void;
  onEvents?: Record<string, (params: any) => void>;
}

const ChartContainer: React.FC<ChartContainerProps> = ({
  title,
  isLoading = false,
  hasError = false,
  error,
  isEmpty = false,
  option,
  style = {},
  loadingText = '正在加载数据...',
  emptyText = '暂无数据',
  errorText = '数据加载失败',
  retryText = '重新加载',
  onRetry,
  children,
  opts = { renderer: 'canvas', devicePixelRatio: 2 },
  onChartReady,
  onEvents
}) => {
  const defaultStyle: React.CSSProperties = {
    width: '100%',
    height: '400px', // 增加高度避免地图被遮挡
    boxSizing: 'border-box',
    border: '1px solid #2C58A6',
    position: 'relative',
    boxShadow: '0 0 10px #2C58A6',
    borderRadius: '8px',
    background: 'rgba(44, 88, 166, 0.05)',
    overflow: 'visible', // 确保tooltip不被裁剪
    zIndex: 1, // 确保tooltip层级正确
    ...style
  };

  // 渲染内容
  const renderContent = () => {
    if (isLoading) {
      return <LoadingComponent text={loadingText} />;
    }

    if (hasError) {
      return (
        <ErrorComponent
          text={errorText}
          error={error}
          onRetry={onRetry}
          retryText={retryText}
        />
      );
    }

    if (isEmpty) {
      return (
        <EmptyDataComponent
          text={emptyText}
          onRetry={onRetry}
          retryText={retryText}
        />
      );
    }

    // 如果有自定义子组件，优先显示子组件
    if (children) {
      return children;
    }

    // 默认显示 ECharts
    if (option) {
      console.log('📈 ReactECharts 正在渲染，option:', option);
      console.log('📈 ReactECharts tooltip配置:', option.tooltip);
      return (
        <ReactECharts
          option={option}
          style={{ height: '100%', width: '100%' }}
          opts={opts}
          onChartReady={(instance: any) => {
            console.log('🎨 ECharts 实例已准备就绪');
            
            // 检测是否为地图（包含geo配置或map类型的series）
            const currentOption = instance.getOption();
            const hasGeo = currentOption && currentOption.geo && currentOption.geo.length > 0;
            const hasMapSeries = currentOption && currentOption.series && 
              currentOption.series.some((s: any) => s.type === 'map');
            const isMap = hasGeo || hasMapSeries;
            
            if (isMap) {
              console.log('检测到地图，设置自定义tooltip', { hasGeo, hasMapSeries });
              // 自定义地图tooltip formatter - 确保显示完整数据
              const customFormatter = function(params: any) {
                console.log('🎯 地图tooltip formatter被调用:', params);
                const d = params.data || {};
                return `
                  <div style="padding: 8px; line-height: 1.5;">
                    <div style="font-weight: bold; color: #00e5ff; margin-bottom: 6px; font-size: 14px;">${params.name}</div>
                    <div>健康风险评分：<span style="color: #ffa500; font-weight: bold;">${d.value || '无数据'}</span></div>
                    <div>高风险人数：<span style="color: #ff4d4f; font-weight: bold;">${d.high_risk_count || 0}</span> 人</div>
                    <div>高血压率：<span style="color: #ff7043; font-weight: bold;">${((d.hypertension_rate || 0) * 100).toFixed(1)}%</span></div>
                    <div>糖尿病率：<span style="color: #ff9800; font-weight: bold;">${((d.diabetes_rate || 0) * 100).toFixed(1)}%</span></div>
                    <div>总用户数：<span style="color: #52c41a; font-weight: bold;">${d.total_users || 0}</span> 人</div>
                  </div>
                `;
              };
              
              // 为地图设置自定义tooltip
              instance.setOption({
                tooltip: {
                  show: true,
                  trigger: 'item',
                  backgroundColor: 'rgba(0, 0, 0, 0.9)',
                  borderColor: '#2C58A6',
                  borderWidth: 1,
                  textStyle: { color: '#fff' },
                  padding: [10, 12],
                  extraCssText: 'box-shadow: 0 0 10px rgba(44, 88, 166, 0.5); border-radius: 4px;',
                  formatter: customFormatter
                }
              }, false, false);
              console.log('✅ 地图自定义tooltip设置完成');
            }
            
            onChartReady?.();
          }}
          onEvents={onEvents}
          notMerge={false}  // 🧪 改为合并配置，避免地图消失
          lazyUpdate={false}  // 立即更新
        />
      );
    }

    // 如果没有任何内容，显示空数据状态
    return (
      <EmptyDataComponent
        text={emptyText}
        onRetry={onRetry}
        retryText={retryText}
      />
    );
  };

  return (
    <div style={defaultStyle}>
      {/* 标题 */}
      <div style={{
        width: 'auto',
        minWidth: '180px',
        maxWidth: '280px',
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
        justifyContent: 'center',
        padding: '0 20px',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis'
      }}>
        {title}
      </div>

      {/* 内容区域 */}
      <div style={{ 
        height: '100%', 
        width: '100%',
        padding: isLoading || hasError || isEmpty ? 0 : undefined
      }}>
        {renderContent()}
      </div>
    </div>
  );
};

export default ChartContainer;
