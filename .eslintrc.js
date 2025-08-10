module.exports = {
  root: true, // 确保 ESLint 从当前目录开始找配置
  parser: '@typescript-eslint/parser', // 让 ESLint 识别 TypeScript
  parserOptions: {
    ecmaVersion: 2021, // 支持最新 ECMAScript 语法
    sourceType: 'module', // 支持 import/export
    ecmaFeatures: {
      jsx: true, // 支持 JSX
    },
  },
  env: {
    browser: true, // 浏览器环境
    es2021: true, // 支持 ES2021 全局变量
    node: true, // 如果有 Node 脚本也可以 lint
  },
  extends: [
    'react-app', // CRA 自带 React 规则
    'react-app/jest', // CRA 自带 Jest 测试规则
    'plugin:@typescript-eslint/recommended', // TypeScript 推荐规则
    'plugin:prettier/recommended', // 让 Prettier 和 ESLint 协作
  ],
  plugins: [
    '@typescript-eslint',
    'prettier',
  ],
  rules: {
    // Prettier 格式化错误会显示为 ESLint 错误
    'prettier/prettier': 'error',

    // TypeScript 相关规则自定义
    '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    '@typescript-eslint/no-explicit-any': 'off',

    // React 相关规则自定义
    'react/react-in-jsx-scope': 'off', // React 17+ 不需要手动引入 React
  },
};
