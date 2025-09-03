# 四川地图集成指南

## 概述

本项目支持使用阿里云 DataV 平台的 GeoJSON 文件来显示真实的四川地图。系统会自动加载地图数据，如果加载失败则使用备选的柱状图方案。

## 集成步骤

### 1. 获取四川地图数据

#### 方法一：从阿里云 DataV 下载
1. 访问 [阿里云 DataV 平台](https://datav.aliyun.com/)
2. 进入地图组件
3. 选择四川省地图
4. 下载 GeoJSON 格式的地图数据

#### 方法二：使用开源地图数据
- [GADM](https://gadm.org/) - 提供全球行政区划数据
- [Natural Earth](https://www.naturalearthdata.com/) - 提供自然地理数据

### 2. 放置地图文件

将下载的 GeoJSON 文件重命名为 `sichuan.json` 并放置在：
```
public/maps/sichuan.json
```

### 3. 文件结构要求

GeoJSON 文件应包含以下结构：
```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": {
        "name": "成都市",
        "adcode": "510100"
      },
      "geometry": {
        "type": "MultiPolygon",
        "coordinates": [...]
      }
    }
  ]
}
```

### 4. 地区名称映射

确保 GeoJSON 文件中的地区名称与代码中的名称一致：

| 地区名称 | 代码中的名称 |
|---------|-------------|
| 成都市 | 成都市 |
| 绵阳市 | 绵阳市 |
| 德阳市 | 德阳市 |
| 南充市 | 南充市 |
| 宜宾市 | 宜宾市 |
| 泸州市 | 泸州市 |
| 达州市 | 达州市 |
| 内江市 | 内江市 |
| 乐山市 | 乐山市 |
| 自贡市 | 自贡市 |
| 攀枝花市 | 攀枝花市 |
| 广元市 | 广元市 |
| 遂宁市 | 遂宁市 |
| 广安市 | 广安市 |
| 巴中市 | 巴中市 |
| 雅安市 | 雅安市 |
| 眉山市 | 眉山市 |
| 资阳市 | 资阳市 |
| 甘孜藏族自治州 | 甘孜藏族自治州 |
| 凉山彝族自治州 | 凉山彝族自治州 |
| 阿坝藏族羌族自治州 | 阿坝藏族羌族自治州 |

## 技术实现

### 1. 地图加载器 (`src/utils/mapLoader.ts`)

```typescript
// 加载四川地图数据
export const loadSichuanMap = async (): Promise<void> => {
  await loadMapData('sichuan', '/maps/sichuan.json');
};
```

### 2. 自动降级机制

如果地图加载失败，系统会自动使用柱状图作为备选方案：

```typescript
const getSichuanMapOption = () => {
  if (mapLoaded) {
    // 使用真实地图
    return { /* 地图配置 */ };
  }
  
  // 备选方案：柱状图
  return { /* 柱状图配置 */ };
};
```

### 3. 加载状态指示

页面会显示地图加载状态：
- 加载中：显示"（地图加载中...）"
- 加载成功：显示真实地图
- 加载失败：显示柱状图

## 测试方法

### 1. 测试真实地图
1. 将正确的 GeoJSON 文件放置在 `public/maps/sichuan.json`
2. 启动应用：`npm run dev`
3. 使用管理员账号登录
4. 查看地图是否正确显示

### 2. 测试降级机制
1. 删除或重命名 `public/maps/sichuan.json` 文件
2. 刷新页面
3. 确认显示柱状图备选方案

### 3. 检查控制台
- 成功：`地图 sichuan 加载成功`
- 失败：`加载地图 sichuan 失败: [错误信息]`

## 性能优化

### 1. 地图缓存
- 地图数据会自动缓存，避免重复加载
- 使用 `clearMapCache()` 清除缓存

### 2. 文件大小优化
- 压缩 GeoJSON 文件大小
- 移除不必要的属性字段
- 简化坐标精度

### 3. 异步加载
- 地图数据异步加载，不阻塞页面渲染
- 支持加载状态指示

## 常见问题

### Q: 地图显示空白
A: 检查 GeoJSON 文件格式是否正确，地区名称是否匹配

### Q: 地图加载失败
A: 检查文件路径是否正确，网络连接是否正常

### Q: 地区名称不匹配
A: 修改 GeoJSON 文件中的地区名称，或更新代码中的名称映射

### Q: 地图文件太大
A: 使用地图简化工具压缩文件，或使用更简化的地图数据

## 扩展功能

### 1. 支持更多地图
```typescript
// 加载其他省份地图
export const loadOtherMap = async (province: string): Promise<void> => {
  await loadMapData(province, `/maps/${province}.json`);
};
```

### 2. 动态地图切换
```typescript
const [currentMap, setCurrentMap] = useState('sichuan');

const handleMapChange = async (mapName: string) => {
  await loadMapData(mapName, `/maps/${mapName}.json`);
  setCurrentMap(mapName);
};
```

### 3. 地图数据更新
```typescript
// 定期更新地图数据
useEffect(() => {
  const interval = setInterval(() => {
    loadSichuanMap();
  }, 300000); // 5分钟更新一次
  
  return () => clearInterval(interval);
}, []);
```

## 总结

通过集成阿里云 DataV 的 GeoJSON 文件，您可以获得：
- 真实准确的四川地图显示
- 自动降级机制确保功能可用
- 良好的用户体验和性能
- 易于维护和扩展的架构

按照本指南操作，您就可以成功集成真实的四川地图数据了！
