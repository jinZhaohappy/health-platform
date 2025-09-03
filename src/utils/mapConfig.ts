import * as echarts from 'echarts';

// 四川地图数据（简化版，使用矩形区域）
const sichuanGeoJson = {
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": { "name": "成都市" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[103.5, 30.5], [104.5, 30.5], [104.5, 31.5], [103.5, 31.5], [103.5, 30.5]]]
      }
    },
    {
      "type": "Feature", 
      "properties": { "name": "绵阳市" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[104.5, 31.5], [105.5, 31.5], [105.5, 32.5], [104.5, 32.5], [104.5, 31.5]]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "德阳市" },
      "geometry": {
        "type": "Polygon", 
        "coordinates": [[[104.0, 30.5], [105.0, 30.5], [105.0, 31.5], [104.0, 31.5], [104.0, 30.5]]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "南充市" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[105.5, 30.5], [106.5, 30.5], [106.5, 31.5], [105.5, 31.5], [105.5, 30.5]]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "宜宾市" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[104.0, 28.5], [105.0, 28.5], [105.0, 29.5], [104.0, 29.5], [104.0, 28.5]]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "泸州市" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[105.0, 28.5], [106.0, 28.5], [106.0, 29.5], [105.0, 29.5], [105.0, 28.5]]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "达州市" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[106.5, 30.5], [107.5, 30.5], [107.5, 31.5], [106.5, 31.5], [106.5, 30.5]]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "内江市" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[104.5, 29.5], [105.5, 29.5], [105.5, 30.5], [104.5, 30.5], [104.5, 29.5]]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "乐山市" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[103.0, 29.5], [104.0, 29.5], [104.0, 30.5], [103.0, 30.5], [103.0, 29.5]]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "自贡市" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[104.5, 29.0], [105.5, 29.0], [105.5, 30.0], [104.5, 30.0], [104.5, 29.0]]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "攀枝花市" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[101.5, 26.5], [102.5, 26.5], [102.5, 27.5], [101.5, 27.5], [101.5, 26.5]]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "广元市" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[105.5, 32.5], [106.5, 32.5], [106.5, 33.5], [105.5, 33.5], [105.5, 32.5]]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "遂宁市" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[105.0, 30.0], [106.0, 30.0], [106.0, 31.0], [105.0, 31.0], [105.0, 30.0]]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "广安市" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[106.0, 30.0], [107.0, 30.0], [107.0, 31.0], [106.0, 31.0], [106.0, 30.0]]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "巴中市" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[106.5, 31.5], [107.5, 31.5], [107.5, 32.5], [106.5, 32.5], [106.5, 31.5]]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "雅安市" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[102.5, 29.5], [103.5, 29.5], [103.5, 30.5], [102.5, 30.5], [102.5, 29.5]]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "眉山市" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[103.5, 29.5], [104.5, 29.5], [104.5, 30.5], [103.5, 30.5], [103.5, 29.5]]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "资阳市" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[104.0, 29.5], [105.0, 29.5], [105.0, 30.5], [104.0, 30.5], [104.0, 29.5]]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "甘孜藏族自治州" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[99.5, 29.5], [102.5, 29.5], [102.5, 32.5], [99.5, 32.5], [99.5, 29.5]]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "凉山彝族自治州" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[101.5, 27.5], [103.5, 27.5], [103.5, 29.5], [101.5, 29.5], [101.5, 27.5]]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "阿坝藏族羌族自治州" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[101.5, 31.5], [104.5, 31.5], [104.5, 33.5], [101.5, 33.5], [101.5, 31.5]]]
      }
    }
  ]
};

// 注册四川地图
export const registerSichuanMap = () => {
  try {
    echarts.registerMap('sichuan', sichuanGeoJson as any);
    console.log('四川地图注册成功');
  } catch (error) {
    console.error('四川地图注册失败:', error);
  }
};
