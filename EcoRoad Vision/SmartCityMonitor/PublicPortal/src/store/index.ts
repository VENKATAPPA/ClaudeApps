import { configureStore } from '@reduxjs/toolkit';
import issuesReducer from './issuesSlice';
import analyticsReducer from './analyticsSlice';
import authReducer from './authSlice';

export const store = configureStore({
  reducer: {
    issues: issuesReducer,
    analytics: analyticsReducer,
    auth: authReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
