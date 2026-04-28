import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { equipmentApi } from '../../services/api';

const initialState = {
  equipmentList: [],
  currentEquipment: null,
  pagination: {
    total: 0,
    page: 1,
    limit: 10,
    pages: 0,
  },
  pendingScrapApplications: [],
  pendingScrapPagination: {
    total: 0,
    page: 1,
    limit: 10,
    pages: 0,
  },
  stats: null,
  loading: false,
  error: null,
};

export const fetchEquipment = createAsyncThunk(
  'equipment/fetchEquipment',
  async (params, { rejectWithValue }) => {
    try {
      const response = await equipmentApi.getAll(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '获取设备列表失败');
    }
  }
);

export const fetchEquipmentById = createAsyncThunk(
  'equipment/fetchEquipmentById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await equipmentApi.getById(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '获取设备详情失败');
    }
  }
);

export const createEquipment = createAsyncThunk(
  'equipment/createEquipment',
  async (data, { rejectWithValue, dispatch }) => {
    try {
      const response = await equipmentApi.create(data);
      dispatch(fetchEquipment({ page: 1, limit: 10 }));
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '创建设备失败');
    }
  }
);

export const updateEquipment = createAsyncThunk(
  'equipment/updateEquipment',
  async ({ id, data }, { rejectWithValue, dispatch }) => {
    try {
      const response = await equipmentApi.update(id, data);
      dispatch(fetchEquipment({ page: 1, limit: 10 }));
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '更新设备失败');
    }
  }
);

export const borrowEquipment = createAsyncThunk(
  'equipment/borrowEquipment',
  async ({ id, data }, { rejectWithValue, dispatch }) => {
    try {
      const response = await equipmentApi.borrow(id, data);
      dispatch(fetchEquipment({ page: 1, limit: 10 }));
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '借用设备失败');
    }
  }
);

export const returnEquipment = createAsyncThunk(
  'equipment/returnEquipment',
  async ({ id, data }, { rejectWithValue, dispatch }) => {
    try {
      const response = await equipmentApi.return(id, data);
      dispatch(fetchEquipment({ page: 1, limit: 10 }));
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '归还设备失败');
    }
  }
);

export const addMaintenance = createAsyncThunk(
  'equipment/addMaintenance',
  async ({ id, data }, { rejectWithValue, dispatch }) => {
    try {
      const response = await equipmentApi.addMaintenance(id, data);
      dispatch(fetchEquipment({ page: 1, limit: 10 }));
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '添加维护记录失败');
    }
  }
);

export const applyScrapEquipment = createAsyncThunk(
  'equipment/applyScrapEquipment',
  async ({ id, data }, { rejectWithValue, dispatch }) => {
    try {
      const response = await equipmentApi.applyScrap(id, data);
      dispatch(fetchEquipment({ page: 1, limit: 10 }));
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '申请报废失败');
    }
  }
);

export const approveScrapEquipment = createAsyncThunk(
  'equipment/approveScrapEquipment',
  async ({ id, data }, { rejectWithValue, dispatch }) => {
    try {
      const response = await equipmentApi.approveScrap(id, data);
      dispatch(fetchEquipment({ page: 1, limit: 10 }));
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '审批报废申请失败');
    }
  }
);

export const fetchPendingScrapApplications = createAsyncThunk(
  'equipment/fetchPendingScrapApplications',
  async (params, { rejectWithValue }) => {
    try {
      const response = await equipmentApi.getPendingScrapApplications(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '获取待审批报废申请失败');
    }
  }
);

export const scrapEquipment = createAsyncThunk(
  'equipment/scrapEquipment',
  async ({ id, data }, { rejectWithValue, dispatch }) => {
    try {
      const response = await equipmentApi.scrap(id, data);
      dispatch(fetchEquipment({ page: 1, limit: 10 }));
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '报废设备失败');
    }
  }
);

export const deleteEquipment = createAsyncThunk(
  'equipment/deleteEquipment',
  async (id, { rejectWithValue, dispatch }) => {
    try {
      const response = await equipmentApi.delete(id);
      dispatch(fetchEquipment({ page: 1, limit: 10 }));
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '删除设备失败');
    }
  }
);

export const fetchEquipmentStats = createAsyncThunk(
  'equipment/fetchEquipmentStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await equipmentApi.getStats();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '获取设备统计失败');
    }
  }
);

const equipmentSlice = createSlice({
  name: 'equipment',
  initialState,
  reducers: {
    clearCurrentEquipment: (state) => {
      state.currentEquipment = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEquipment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEquipment.fulfilled, (state, action) => {
        state.loading = false;
        state.equipmentList = action.payload.equipment;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchEquipment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchEquipmentById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEquipmentById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentEquipment = action.payload;
      })
      .addCase(fetchEquipmentById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createEquipment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createEquipment.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(createEquipment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateEquipment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateEquipment.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updateEquipment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(deleteEquipment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteEquipment.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(deleteEquipment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchEquipmentStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEquipmentStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
      })
      .addCase(fetchEquipmentStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(applyScrapEquipment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(applyScrapEquipment.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(applyScrapEquipment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(approveScrapEquipment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(approveScrapEquipment.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(approveScrapEquipment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchPendingScrapApplications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPendingScrapApplications.fulfilled, (state, action) => {
        state.loading = false;
        state.pendingScrapApplications = action.payload.equipment;
        state.pendingScrapPagination = action.payload.pagination;
      })
      .addCase(fetchPendingScrapApplications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearCurrentEquipment, clearError } = equipmentSlice.actions;

export const selectEquipmentList = (state) => state.equipment.equipmentList;
export const selectCurrentEquipment = (state) => state.equipment.currentEquipment;
export const selectEquipmentPagination = (state) => state.equipment.pagination;
export const selectPendingScrapApplications = (state) => state.equipment.pendingScrapApplications;
export const selectPendingScrapPagination = (state) => state.equipment.pendingScrapPagination;
export const selectEquipmentStats = (state) => state.equipment.stats;
export const selectEquipmentLoading = (state) => state.equipment.loading;
export const selectEquipmentError = (state) => state.equipment.error;

export default equipmentSlice.reducer;