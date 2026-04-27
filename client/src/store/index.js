import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import personnelReducer from '../features/personnel/personnelSlice';
import projectReducer from '../features/projects/projectSlice';
import achievementReducer from '../features/achievements/achievementSlice';
import equipmentReducer from '../features/equipment/equipmentSlice';
import noticeReducer from '../features/notices/noticeSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    personnel: personnelReducer,
    projects: projectReducer,
    achievements: achievementReducer,
    equipment: equipmentReducer,
    notices: noticeReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export default store;