import * as echarts from 'echarts';

// 地图数据缓存
const mapCache = new Map<string, any>();

/**
 * 加载地图数据
 * @param mapName 地图名称
 * @param mapPath 地图文件路径
 */
export const loadMapData = async (mapName: string, mapPath: string): Promise<void> => {
  try {
    // 检查缓存
    if (mapCache.has(mapName)) {
      console.log(`地图 ${mapName} 已从缓存加载`);
      return;
    }

    // 从 public 目录加载 GeoJSON 文件
    const response = await fetch(mapPath);
    if (!response.ok) {
      throw new Error(`Failed to load map data: ${response.statusText}`);
    }

    const geoJson = await response.json();
    
    // 注册地图到 ECharts
    echarts.registerMap(mapName, geoJson);
    
    // 缓存地图数据
    mapCache.set(mapName, geoJson);
    
    console.log(`地图 ${mapName} 加载成功`);
  } catch (error) {
    console.error(`加载地图 ${mapName} 失败:`, error);
    throw error;
  }
};

/**
 * 加载四川地图数据
 */
export const loadSichuanMap = async (): Promise<void> => {
  try {
    // 优先使用阿里云DataV的原始地图数据
    console.log('正在加载阿里云DataV四川地图数据...');
    await loadMapData('sichuan', '/maps/sichuan.json');
    console.log('阿里云DataV地图数据加载成功');
  } catch (error) {
    console.error('阿里云DataV地图数据加载失败:', error);
    throw new Error(`地图数据加载失败: ${error instanceof Error ? error.message : '未知错误'}`);
  }
};

/**
 * 获取地图数据（如果已加载）
 */
export const getMapData = (mapName: string): any => {
  return mapCache.get(mapName);
};

/**
 * 清除地图缓存
 */
export const clearMapCache = (): void => {
  mapCache.clear();
};
