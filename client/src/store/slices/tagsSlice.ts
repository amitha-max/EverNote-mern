import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Tag, TagFilters, TagFormData } from '../../types';
import { tagsAPI } from '../../services/api';

interface TagsState {
  tags: Tag[];
  popularTags: Tag[];
  currentTag: Tag | null;
  isLoading: boolean;
  isCreating: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  error: string | null;
}

const initialState: TagsState = {
  tags: [],
  popularTags: [],
  currentTag: null,
  isLoading: false,
  isCreating: false,
  isUpdating: false,
  isDeleting: false,
  error: null,
};

// Async thunks
export const fetchTags = createAsyncThunk(
  'tags/fetchTags',
  async (filters: TagFilters = {}, { rejectWithValue }) => {
    try {
      const response = await tagsAPI.getTags(filters);
      return response.data.tags;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch tags');
    }
  }
);

export const fetchPopularTags = createAsyncThunk(
  'tags/fetchPopularTags',
  async (_, { rejectWithValue }) => {
    try {
      const response = await tagsAPI.getTags({ popular: true });
      return response.data.tags;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch popular tags');
    }
  }
);

export const fetchTag = createAsyncThunk(
  'tags/fetchTag',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await tagsAPI.getTag(id);
      return response.data.tag;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch tag');
    }
  }
);

export const createTag = createAsyncThunk(
  'tags/createTag',
  async (tagData: TagFormData, { rejectWithValue }) => {
    try {
      const response = await tagsAPI.createTag(tagData);
      return response.data.tag;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create tag');
    }
  }
);

export const updateTag = createAsyncThunk(
  'tags/updateTag',
  async ({ id, data }: { id: string; data: Partial<TagFormData> }, { rejectWithValue }) => {
    try {
      const response = await tagsAPI.updateTag(id, data);
      return response.data.tag;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update tag');
    }
  }
);

export const deleteTag = createAsyncThunk(
  'tags/deleteTag',
  async (id: string, { rejectWithValue }) => {
    try {
      await tagsAPI.deleteTag(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete tag');
    }
  }
);

const tagsSlice = createSlice({
  name: 'tags',
  initialState,
  reducers: {
    setCurrentTag: (state, action: PayloadAction<Tag | null>) => {
      state.currentTag = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Tags
      .addCase(fetchTags.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTags.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tags = action.payload;
        state.error = null;
      })
      .addCase(fetchTags.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch Popular Tags
      .addCase(fetchPopularTags.fulfilled, (state, action) => {
        state.popularTags = action.payload;
      })
      // Fetch Tag
      .addCase(fetchTag.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTag.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentTag = action.payload;
        state.error = null;
      })
      .addCase(fetchTag.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Create Tag
      .addCase(createTag.pending, (state) => {
        state.isCreating = true;
        state.error = null;
      })
      .addCase(createTag.fulfilled, (state, action) => {
        state.isCreating = false;
        state.tags.unshift(action.payload);
        state.error = null;
      })
      .addCase(createTag.rejected, (state, action) => {
        state.isCreating = false;
        state.error = action.payload as string;
      })
      // Update Tag
      .addCase(updateTag.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(updateTag.fulfilled, (state, action) => {
        state.isUpdating = false;
        const index = state.tags.findIndex(tag => tag.id === action.payload.id);
        if (index !== -1) {
          state.tags[index] = action.payload;
        }
        if (state.currentTag?.id === action.payload.id) {
          state.currentTag = action.payload;
        }
        state.error = null;
      })
      .addCase(updateTag.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload as string;
      })
      // Delete Tag
      .addCase(deleteTag.pending, (state) => {
        state.isDeleting = true;
        state.error = null;
      })
      .addCase(deleteTag.fulfilled, (state, action) => {
        state.isDeleting = false;
        state.tags = state.tags.filter(tag => tag.id !== action.payload);
        if (state.currentTag?.id === action.payload) {
          state.currentTag = null;
        }
        state.error = null;
      })
      .addCase(deleteTag.rejected, (state, action) => {
        state.isDeleting = false;
        state.error = action.payload as string;
      });
  },
});

export const { setCurrentTag, clearError } = tagsSlice.actions;
export default tagsSlice.reducer;