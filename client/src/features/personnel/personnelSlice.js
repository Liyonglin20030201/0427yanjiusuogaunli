import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { personnelApi } from '../../services/api';

const initialState = {
  personnelList: [],
  currentPersonnel: null,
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

export const fetchPersonnel = createAsyncThunk(
  'personnel/fetchPersonnel',
  async (params, { rejectWithValue }) => {
    try {
      const response = await personnelApi.getAll(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '获取人员列表失败');
    }
  }
);

export const fetchPersonnelById = createAsyncThunk(
  'personnel/fetchPersonnelById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await personnelApi.getById(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '获取人员详情失败');
    }
  }
);

export const createPersonnel = createAsyncThunk(
  'personnel/createPersonnel',
  async (data, { rejectWithValue, dispatch }) => {
    try {
      const response = await personnelApi.create(data);
      dispatch(fetchPersonnel({ page: 1, limit: 10 }));
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '创建人员失败');
    }
  }
);

export const updatePersonnel = createAsyncThunk(
  'personnel/updatePersonnel',
  async ({ id, data }, { rejectWithValue, dispatch }) => {
    try {
      const response = await personnelApi.update(id, data);
      dispatch(fetchPersonnel({ page: 1, limit: 10 }));
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '更新人员失败');
    }
  }
);

export const deletePersonnel = createAsyncThunk(
  'personnel/deletePersonnel',
  async (id, { rejectWithValue, dispatch }) => {
    try {
      const response = await personnelApi.delete(id);
      dispatch(fetchPersonnel({ page: 1, limit: 10 }));
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '删除人员失败');
    }
  }
);

export const fetchPersonnelStats = createAsyncThunk(
  'personnel/fetchPersonnelStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await personnelApi.getStats();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '获取人员统计失败');
    }
  }
);

const personnelSlice = createSlice({
  name: 'personnel',
  initialState,
  reducers: {
    clearCurrentPersonnel: (state) => {
      state.currentPersonnel = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPersonnel.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPersonnel.fulfilled, (state, action) => {
        state.loading = false;
        state.personnelList = action.payload.personnel;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchPersonnel.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchPersonnelById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPersonnelById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentPersonnel = action.payload;
      })
      .addCase(fetchPersonnelById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createPersonnel.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createPersonnel.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(createPersonnel.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updatePersonnel.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updatePersonnel.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updatePersonnel.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(deletePersonnel.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deletePersonnel.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(deletePersonnel.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchPersonnelStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPersonnelStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
      })
      .addCase(fetchPersonnelStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearCurrentPersonnel, clearError } = personnelSlice.actions;

export const selectPersonnelList = (state) => state.personnel.personnelList;
export const selectCurrentPersonnel = (state) => state.personnel.currentPersonnel;
export const selectPersonnelPagination = (state) => state.personnel.pagination;
export const selectPersonnelStats = (state) => state.personnel.stats;
export const selectPersonnelLoading = (state) => state.personnel.loading;
export const selectPersonnelError = (state) => state.personnel.error;

export default personnelSlice.reducer;