import { configureStore } from '@reduxjs/toolkit';
import userReducer from './slices/userSlice';

// 临时禁用Redux持久化，使用简单的store配置
export const store = configureStore({
  reducer: {
    user: userReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
});

// 临时禁用persistor
export const persistor = null;

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
