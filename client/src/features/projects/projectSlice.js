import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { projectApi } from '../../services/api';

const initialState = {
  projectList: [],
  currentProject: null,
  pagination: {
    total: 0,
    page: 1,
    limit: 10,
    pages: 0,
  },
  stats: null,
  budgetOverview: null,
  projectAchievements: [],
  loading: false,
  error: null,
};

export const fetchProjects = createAsyncThunk(
  'projects/fetchProjects',
  async (params, { rejectWithValue }) => {
    try {
      const response = await projectApi.getAll(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '获取项目列表失败');
    }
  }
);

export const fetchProjectById = createAsyncThunk(
  'projects/fetchProjectById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await projectApi.getById(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '获取项目详情失败');
    }
  }
);

export const createProject = createAsyncThunk(
  'projects/createProject',
  async (data, { rejectWithValue, dispatch }) => {
    try {
      const response = await projectApi.create(data);
      dispatch(fetchProjects({ page: 1, limit: 10 }));
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '创建项目失败');
    }
  }
);

export const updateProject = createAsyncThunk(
  'projects/updateProject',
  async ({ id, data }, { rejectWithValue, dispatch }) => {
    try {
      const response = await projectApi.update(id, data);
      dispatch(fetchProjects({ page: 1, limit: 10 }));
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '更新项目失败');
    }
  }
);

export const deleteProject = createAsyncThunk(
  'projects/deleteProject',
  async (id, { rejectWithValue, dispatch }) => {
    try {
      const response = await projectApi.delete(id);
      dispatch(fetchProjects({ page: 1, limit: 10 }));
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '删除项目失败');
    }
  }
);

export const fetchProjectStats = createAsyncThunk(
  'projects/fetchProjectStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await projectApi.getStats();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '获取项目统计失败');
    }
  }
);

export const fetchBudgetOverview = createAsyncThunk(
  'projects/fetchBudgetOverview',
  async (_, { rejectWithValue }) => {
    try {
      const response = await projectApi.getBudgetOverview();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '获取经费概览失败');
    }
  }
);

export const updateWarningThreshold = createAsyncThunk(
  'projects/updateWarningThreshold',
  async ({ projectId, threshold }, { rejectWithValue }) => {
    try {
      const response = await projectApi.updateWarningThreshold(projectId, { threshold });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '更新预警阈值失败');
    }
  }
);

export const checkBudgetWarnings = createAsyncThunk(
  'projects/checkBudgetWarnings',
  async (_, { rejectWithValue }) => {
    try {
      const response = await projectApi.checkBudgetWarnings();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '检查经费预警失败');
    }
  }
);

export const fetchProjectAchievements = createAsyncThunk(
  'projects/fetchProjectAchievements',
  async (projectId, { rejectWithValue }) => {
    try {
      const response = await projectApi.getProjectAchievements(projectId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '获取项目成果失败');
    }
  }
);

const projectSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {
    clearCurrentProject: (state) => {
      state.currentProject = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.loading = false;
        state.projectList = action.payload.projects;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchProjectById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProjectById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentProject = action.payload;
      })
      .addCase(fetchProjectById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createProject.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createProject.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(createProject.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateProject.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProject.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updateProject.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(deleteProject.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteProject.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(deleteProject.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchProjectStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProjectStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
      })
      .addCase(fetchProjectStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchBudgetOverview.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBudgetOverview.fulfilled, (state, action) => {
        state.loading = false;
        state.budgetOverview = action.payload;
      })
      .addCase(fetchBudgetOverview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchProjectAchievements.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProjectAchievements.fulfilled, (state, action) => {
        state.loading = false;
        state.projectAchievements = action.payload.achievements || [];
      })
      .addCase(fetchProjectAchievements.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearCurrentProject, clearError } = projectSlice.actions;

export const selectProjectList = (state) => state.projects.projectList;
export const selectCurrentProject = (state) => state.projects.currentProject;
export const selectProjectPagination = (state) => state.projects.pagination;
export const selectProjectStats = (state) => state.projects.stats;
export const selectBudgetOverview = (state) => state.projects.budgetOverview;
export const selectProjectAchievements = (state) => state.projects.projectAchievements;
export const selectProjectLoading = (state) => state.projects.loading;
export const selectProjectError = (state) => state.projects.error;

export default projectSlice.reducer;