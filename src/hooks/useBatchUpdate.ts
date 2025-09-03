import { useState, useCallback, useRef, useEffect } from 'react';

// 批量更新配置
export interface BatchUpdateOptions {
  batchSize?: number;          // 批次大小
  batchDelay?: number;         // 批处理延迟时间（毫秒）
  maxWaitTime?: number;        // 最大等待时间（毫秒）
  onBatchUpdate?: (batch: any[]) => void;  // 批量更新回调
}

// 默认配置
const DEFAULT_OPTIONS: Required<BatchUpdateOptions> = {
  batchSize: 50,
  batchDelay: 100,
  maxWaitTime: 1000,
  onBatchUpdate: () => {}
};

export interface UseBatchUpdateReturn<T> {
  addUpdate: (data: T) => void;
  flushUpdates: () => void;
  pendingCount: number;
  isProcessing: boolean;
}

export const useBatchUpdate = <T = any>(
  options: BatchUpdateOptions = {}
): UseBatchUpdateReturn<T> => {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  
  const [pendingCount, setPendingCount] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const batchRef = useRef<T[]>([]);
  const batchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const maxWaitTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const firstAddTimeRef = useRef<number | null>(null);

  // 清理定时器
  const clearTimers = useCallback(() => {
    if (batchTimeoutRef.current) {
      clearTimeout(batchTimeoutRef.current);
      batchTimeoutRef.current = null;
    }
    if (maxWaitTimeoutRef.current) {
      clearTimeout(maxWaitTimeoutRef.current);
      maxWaitTimeoutRef.current = null;
    }
  }, []);

  // 处理批量更新
  const processBatch = useCallback(() => {
    if (batchRef.current.length === 0) return;

    const batch = [...batchRef.current];
    batchRef.current = [];
    setPendingCount(0);
    firstAddTimeRef.current = null;
    clearTimers();

    setIsProcessing(true);
    
    try {
      opts.onBatchUpdate(batch);
    } catch (error) {
      console.error('批量更新处理失败:', error);
    } finally {
      setIsProcessing(false);
    }
  }, [opts, clearTimers]);

  // 添加更新
  const addUpdate = useCallback((data: T) => {
    batchRef.current.push(data);
    setPendingCount(batchRef.current.length);

    // 记录第一次添加的时间
    if (firstAddTimeRef.current === null) {
      firstAddTimeRef.current = Date.now();
      
      // 设置最大等待时间定时器
      maxWaitTimeoutRef.current = setTimeout(() => {
        console.log('达到最大等待时间，强制处理批量更新');
        processBatch();
      }, opts.maxWaitTime);
    }

    // 如果达到批次大小，立即处理
    if (batchRef.current.length >= opts.batchSize) {
      console.log('达到批次大小，立即处理批量更新');
      processBatch();
      return;
    }

    // 重置批处理延迟定时器
    if (batchTimeoutRef.current) {
      clearTimeout(batchTimeoutRef.current);
    }
    
    batchTimeoutRef.current = setTimeout(() => {
      console.log('批处理延迟时间到，处理批量更新');
      processBatch();
    }, opts.batchDelay);
  }, [opts.batchSize, opts.batchDelay, processBatch]);

  // 立即刷新所有待处理的更新
  const flushUpdates = useCallback(() => {
    if (batchRef.current.length > 0) {
      console.log('手动刷新批量更新');
      processBatch();
    }
  }, [processBatch]);

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  return {
    addUpdate,
    flushUpdates,
    pendingCount,
    isProcessing
  };
};

export default useBatchUpdate;
