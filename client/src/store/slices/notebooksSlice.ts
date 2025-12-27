import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Notebook, NotebookFilters, NotebookFormData } from '../../types';
import { notebooksAPI } from '../../services/api';

interface NotebooksState {
  notebooks: Notebook[];
  currentNotebook: Notebook | null;
  isLoading: boolean;
  isCreating: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  error: string | null;
}

const initialState: NotebooksState = {
  notebooks: [],
  currentNotebook: null,
  isLoading: false,
  isCreating: false,
  isUpdating: false,
  isDeleting: false,
  error: null,
};

// Async thunks
export const fetchNotebooks = createAsyncThunk(
  'notebooks/fetchNotebooks',
  async (filters: NotebookFilters = {}, { rejectWithValue }) => {
    try {
      const response = await notebooksAPI.getNotebooks(filters);
      return response.data.notebooks;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch notebooks');
    }
  }
);

export const fetchNotebook = createAsyncThunk(
  'notebooks/fetchNotebook',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await notebooksAPI.getNotebook(id);
      return response.data.notebook;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch notebook');
    }
  }
);

export const createNotebook = createAsyncThunk(
  'notebooks/createNotebook',
  async (notebookData: NotebookFormData, { rejectWithValue }) => {
    try {
      const response = await notebooksAPI.createNotebook(notebookData);
      return response.data.notebook;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create notebook');
    }
  }
);

export const updateNotebook = createAsyncThunk(
  'notebooks/updateNotebook',
  async ({ id, data }: { id: string; data: Partial<NotebookFormData> }, { rejectWithValue }) => {
    try {
      const response = await notebooksAPI.updateNotebook(id, data);
      return response.data.notebook;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update notebook');
    }
  }
);

export const deleteNotebook = createAsyncThunk(
  'notebooks/deleteNotebook',
  async (id: string, { rejectWithValue }) => {
    try {
      await notebooksAPI.deleteNotebook(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete notebook');
    }
  }
);

export const toggleArchiveNotebook = createAsyncThunk(
  'notebooks/toggleArchiveNotebook',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await notebooksAPI.toggleArchiveNotebook(id);
      return { id, isArchived: response.data.isArchived };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to toggle archive');
    }
  }
);

const notebooksSlice = createSlice({
  name: 'notebooks',
  initialState,
  reducers: {
    setCurrentNotebook: (state, action: PayloadAction<Notebook | null>) => {
      state.currentNotebook = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Notebooks
      .addCase(fetchNotebooks.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchNotebooks.fulfilled, (state, action) => {
        state.isLoading = false;
        state.notebooks = action.payload;
        state.error = null;
      })
      .addCase(fetchNotebooks.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch Notebook
      .addCase(fetchNotebook.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchNotebook.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentNotebook = action.payload;
        state.error = null;
      })
      .addCase(fetchNotebook.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Create Notebook
      .addCase(createNotebook.pending, (state) => {
        state.isCreating = true;
        state.error = null;
      })
      .addCase(createNotebook.fulfilled, (state, action) => {
        state.isCreating = false;
        state.notebooks.unshift(action.payload);
        state.error = null;
      })
      .addCase(createNotebook.rejected, (state, action) => {
        state.isCreating = false;
        state.error = action.payload as string;
      })
      // Update Notebook
      .addCase(updateNotebook.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(updateNotebook.fulfilled, (state, action) => {
        state.isUpdating = false;
        const index = state.notebooks.findIndex(notebook => notebook.id === action.payload.id);
        if (index !== -1) {
          state.notebooks[index] = action.payload;
        }
        if (state.currentNotebook?.id === action.payload.id) {
          state.currentNotebook = action.payload;
        }
        state.error = null;
      })
      .addCase(updateNotebook.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload as string;
      })
      // Delete Notebook
      .addCase(deleteNotebook.pending, (state) => {
        state.isDeleting = true;
        state.error = null;
      })
      .addCase(deleteNotebook.fulfilled, (state, action) => {
        state.isDeleting = false;
        state.notebooks = state.notebooks.filter(notebook => notebook.id !== action.payload);
        if (state.currentNotebook?.id === action.payload) {
          state.currentNotebook = null;
        }
        state.error = null;
      })
      .addCase(deleteNotebook.rejected, (state, action) => {
        state.isDeleting = false;
        state.error = action.payload as string;
      })
      // Toggle Archive
      .addCase(toggleArchiveNotebook.fulfilled, (state, action) => {
        const { id, isArchived } = action.payload;
        const index = state.notebooks.findIndex(notebook => notebook.id === id);
        if (index !== -1) {
          state.notebooks[index].isArchived = isArchived;
        }
        if (state.currentNotebook?.id === id) {
          state.currentNotebook.isArchived = isArchived;
        }
      });
  },
});

export const { setCurrentNotebook, clearError } = notebooksSlice.actions;
export default notebooksSlice.reducer;