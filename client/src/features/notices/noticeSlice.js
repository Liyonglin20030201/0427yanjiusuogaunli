import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { noticeApi } from '../../services/api';

const initialState = {
  noticeList: [],
  latestNotices: [],
  currentNotice: null,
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

export const fetchNotices = createAsyncThunk(
  'notices/fetchNotices',
  async (params, { rejectWithValue }) => {
    try {
      const response = await noticeApi.getAll(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '获取公告列表失败');
    }
  }
);

export const fetchLatestNotices = createAsyncThunk(
  'notices/fetchLatestNotices',
  async (params, { rejectWithValue }) => {
    try {
      const response = await noticeApi.getLatest(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '获取最新公告失败');
    }
  }
);

export const fetchNoticeById = createAsyncThunk(
  'notices/fetchNoticeById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await noticeApi.getById(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '获取公告详情失败');
    }
  }
);

export const createNotice = createAsyncThunk(
  'notices/createNotice',
  async (data, { rejectWithValue, dispatch }) => {
    try {
      const response = await noticeApi.create(data);
      dispatch(fetchNotices({ page: 1, limit: 10 }));
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '创建公告失败');
    }
  }
);

export const updateNotice = createAsyncThunk(
  'notices/updateNotice',
  async ({ id, data }, { rejectWithValue, dispatch }) => {
    try {
      const response = await noticeApi.update(id, data);
      dispatch(fetchNotices({ page: 1, limit: 10 }));
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '更新公告失败');
    }
  }
);

export const publishNotice = createAsyncThunk(
  'notices/publishNotice',
  async (id, { rejectWithValue, dispatch }) => {
    try {
      const response = await noticeApi.publish(id);
      dispatch(fetchNotices({ page: 1, limit: 10 }));
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '发布公告失败');
    }
  }
);

export const deleteNotice = createAsyncThunk(
  'notices/deleteNotice',
  async (id, { rejectWithValue, dispatch }) => {
    try {
      const response = await noticeApi.delete(id);
      dispatch(fetchNotices({ page: 1, limit: 10 }));
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '删除公告失败');
    }
  }
);

export const fetchNoticeStats = createAsyncThunk(
  'notices/fetchNoticeStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await noticeApi.getStats();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '获取公告统计失败');
    }
  }
);

const noticeSlice = createSlice({
  name: 'notices',
  initialState,
  reducers: {
    clearCurrentNotice: (state) => {
      state.currentNotice = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotices.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNotices.fulfilled, (state, action) => {
        state.loading = false;
        state.noticeList = action.payload.notices;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchNotices.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchLatestNotices.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLatestNotices.fulfilled, (state, action) => {
        state.loading = false;
        state.latestNotices = action.payload.notices;
      })
      .addCase(fetchLatestNotices.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchNoticeById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNoticeById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentNotice = action.payload;
      })
      .addCase(fetchNoticeById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createNotice.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createNotice.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(createNotice.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateNotice.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateNotice.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updateNotice.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(publishNotice.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(publishNotice.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(publishNotice.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(deleteNotice.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteNotice.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(deleteNotice.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchNoticeStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNoticeStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
      })
      .addCase(fetchNoticeStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearCurrentNotice, clearError } = noticeSlice.actions;

export const selectNoticeList = (state) => state.notices.noticeList;
export const selectLatestNotices = (state) => state.notices.latestNotices;
export const selectCurrentNotice = (state) => state.notices.currentNotice;
export const selectNoticePagination = (state) => state.notices.pagination;
export const selectNoticeStats = (state) => state.notices.stats;
export const selectNoticeLoading = (state) => state.notices.loading;
export const selectNoticeError = (state) => state.notices.error;

export default noticeSlice.reducer;