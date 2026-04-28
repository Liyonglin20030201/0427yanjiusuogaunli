import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { achievementApi } from '../../services/api';

const initialState = {
  achievementList: [],
  currentAchievement: null,
  pagination: {
    total: 0,
    page: 1,
    limit: 10,
    pages: 0,
  },
  stats: null,
  loading: false,
  error: null,
};

export const fetchAchievements = createAsyncThunk(
  'achievements/fetchAchievements',
  async (params, { rejectWithValue }) => {
    try {
      const response = await achievementApi.getAll(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '获取成果列表失败');
    }
  }
);

export const fetchAchievementById = createAsyncThunk(
  'achievements/fetchAchievementById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await achievementApi.getById(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '获取成果详情失败');
    }
  }
);

export const createAchievement = createAsyncThunk(
  'achievements/createAchievement',
  async (data, { rejectWithValue, dispatch }) => {
    try {
      const response = await achievementApi.create(data);
      dispatch(fetchAchievements({ page: 1, limit: 10 }));
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '创建成果失败');
    }
  }
);

export const updateAchievement = createAsyncThunk(
  'achievements/updateAchievement',
  async ({ id, data }, { rejectWithValue, dispatch }) => {
    try {
      const response = await achievementApi.update(id, data);
      dispatch(fetchAchievements({ page: 1, limit: 10 }));
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '更新成果失败');
    }
  }
);

export const reviewAchievement = createAsyncThunk(
  'achievements/reviewAchievement',
  async ({ id, data }, { rejectWithValue, dispatch }) => {
    try {
      const response = await achievementApi.review(id, data);
      dispatch(fetchAchievements({ page: 1, limit: 10 }));
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '审核成果失败');
    }
  }
);

export const deleteAchievement = createAsyncThunk(
  'achievements/deleteAchievement',
  async (id, { rejectWithValue, dispatch }) => {
    try {
      const response = await achievementApi.delete(id);
      dispatch(fetchAchievements({ page: 1, limit: 10 }));
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '删除成果失败');
    }
  }
);

export const fetchAchievementStats = createAsyncThunk(
  'achievements/fetchAchievementStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await achievementApi.getStats();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '获取成果统计失败');
    }
  }
);

const achievementSlice = createSlice({
  name: 'achievements',
  initialState,
  reducers: {
    clearCurrentAchievement: (state) => {
      state.currentAchievement = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAchievements.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAchievements.fulfilled, (state, action) => {
        state.loading = false;
        state.achievementList = action.payload.achievements;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchAchievements.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchAchievementById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAchievementById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentAchievement = action.payload;
      })
      .addCase(fetchAchievementById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createAchievement.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createAchievement.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(createAchievement.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateAchievement.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateAchievement.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updateAchievement.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(reviewAchievement.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(reviewAchievement.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(reviewAchievement.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(deleteAchievement.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteAchievement.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(deleteAchievement.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchAchievementStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAchievementStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
      })
      .addCase(fetchAchievementStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearCurrentAchievement, clearError } = achievementSlice.actions;

export const selectAchievementList = (state) => state.achievements.achievementList;
export const selectCurrentAchievement = (state) => state.achievements.currentAchievement;
export const selectAchievementPagination = (state) => state.achievements.pagination;
export const selectAchievementStats = (state) => state.achievements.stats;
export const selectAchievementLoading = (state) => state.achievements.loading;
export const selectAchievementError = (state) => state.achievements.error;

export default achievementSlice.reducer;