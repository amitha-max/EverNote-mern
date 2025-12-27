import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Note, NoteFilters, NoteFormData } from '../../types';
import { notesAPI } from '../../services/api';

interface NotesState {
  notes: Note[];
  currentNote: Note | null;
  selectedNotes: string[];
  filters: NoteFilters;
  pagination: {
    current: number;
    pages: number;
    total: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  isLoading: boolean;
  isCreating: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  error: string | null;
}

const initialState: NotesState = {
  notes: [],
  currentNote: null,
  selectedNotes: [],
  filters: {
    sortBy: 'updatedAt',
    sortOrder: 'desc',
    isArchived: false,
  },
  pagination: {
    current: 1,
    pages: 1,
    total: 0,
    hasNext: false,
    hasPrev: false,
  },
  isLoading: false,
  isCreating: false,
  isUpdating: false,
  isDeleting: false,
  error: null,
};

// Async thunks
export const fetchNotes = createAsyncThunk(
  'notes/fetchNotes',
  async (params: NoteFilters & { page?: number; limit?: number } = {}, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { notes: NotesState };
      const filters = { ...state.notes.filters, ...params };
      const response = await notesAPI.getNotes(filters);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch notes');
    }
  }
);

export const fetchNote = createAsyncThunk(
  'notes/fetchNote',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await notesAPI.getNote(id);
      return response.data.note;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch note');
    }
  }
);

export const createNote = createAsyncThunk(
  'notes/createNote',
  async (noteData: NoteFormData, { rejectWithValue }) => {
    try {
      const response = await notesAPI.createNote(noteData);
      return response.data.note;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create note');
    }
  }
);

export const updateNote = createAsyncThunk(
  'notes/updateNote',
  async ({ id, data }: { id: string; data: Partial<NoteFormData> }, { rejectWithValue }) => {
    try {
      const response = await notesAPI.updateNote(id, data);
      return response.data.note;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update note');
    }
  }
);

export const deleteNote = createAsyncThunk(
  'notes/deleteNote',
  async (id: string, { rejectWithValue }) => {
    try {
      await notesAPI.deleteNote(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete note');
    }
  }
);

export const restoreNote = createAsyncThunk(
  'notes/restoreNote',
  async (id: string, { rejectWithValue }) => {
    try {
      await notesAPI.restoreNote(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to restore note');
    }
  }
);

export const toggleArchiveNote = createAsyncThunk(
  'notes/toggleArchiveNote',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await notesAPI.toggleArchiveNote(id);
      return { id, isArchived: response.data.isArchived };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to toggle archive');
    }
  }
);

export const duplicateNote = createAsyncThunk(
  'notes/duplicateNote',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await notesAPI.duplicateNote(id);
      return response.data.note;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to duplicate note');
    }
  }
);

const notesSlice = createSlice({
  name: 'notes',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<Partial<NoteFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = initialState.filters;
    },
    setCurrentNote: (state, action: PayloadAction<Note | null>) => {
      state.currentNote = action.payload;
    },
    selectNote: (state, action: PayloadAction<string>) => {
      const noteId = action.payload;
      if (!state.selectedNotes.includes(noteId)) {
        state.selectedNotes.push(noteId);
      }
    },
    deselectNote: (state, action: PayloadAction<string>) => {
      const noteId = action.payload;
      state.selectedNotes = state.selectedNotes.filter(id => id !== noteId);
    },
    toggleSelectNote: (state, action: PayloadAction<string>) => {
      const noteId = action.payload;
      if (state.selectedNotes.includes(noteId)) {
        state.selectedNotes = state.selectedNotes.filter(id => id !== noteId);
      } else {
        state.selectedNotes.push(noteId);
      }
    },
    selectAllNotes: (state, action: PayloadAction<string[]>) => {
      state.selectedNotes = action.payload;
    },
    deselectAllNotes: (state) => {
      state.selectedNotes = [];
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Notes
      .addCase(fetchNotes.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchNotes.fulfilled, (state, action) => {
        state.isLoading = false;
        state.notes = action.payload.items || [];
        state.pagination = action.payload.pagination || initialState.pagination;
        state.error = null;
      })
      .addCase(fetchNotes.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch Note
      .addCase(fetchNote.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchNote.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentNote = action.payload;
        state.error = null;
      })
      .addCase(fetchNote.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Create Note
      .addCase(createNote.pending, (state) => {
        state.isCreating = true;
        state.error = null;
      })
      .addCase(createNote.fulfilled, (state, action) => {
        state.isCreating = false;
        state.notes.unshift(action.payload);
        state.currentNote = action.payload;
        state.error = null;
      })
      .addCase(createNote.rejected, (state, action) => {
        state.isCreating = false;
        state.error = action.payload as string;
      })
      // Update Note
      .addCase(updateNote.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(updateNote.fulfilled, (state, action) => {
        state.isUpdating = false;
        const index = state.notes.findIndex(note => note.id === action.payload.id);
        if (index !== -1) {
          state.notes[index] = action.payload;
        }
        if (state.currentNote?.id === action.payload.id) {
          state.currentNote = action.payload;
        }
        state.error = null;
      })
      .addCase(updateNote.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload as string;
      })
      // Delete Note
      .addCase(deleteNote.pending, (state) => {
        state.isDeleting = true;
        state.error = null;
      })
      .addCase(deleteNote.fulfilled, (state, action) => {
        state.isDeleting = false;
        state.notes = state.notes.filter(note => note.id !== action.payload);
        if (state.currentNote?.id === action.payload) {
          state.currentNote = null;
        }
        state.selectedNotes = state.selectedNotes.filter(id => id !== action.payload);
        state.error = null;
      })
      .addCase(deleteNote.rejected, (state, action) => {
        state.isDeleting = false;
        state.error = action.payload as string;
      })
      // Toggle Archive
      .addCase(toggleArchiveNote.fulfilled, (state, action) => {
        const { id, isArchived } = action.payload;
        const index = state.notes.findIndex(note => note.id === id);
        if (index !== -1) {
          state.notes[index].isArchived = isArchived;
        }
        if (state.currentNote?.id === id) {
          state.currentNote.isArchived = isArchived;
        }
      })
      // Duplicate Note
      .addCase(duplicateNote.fulfilled, (state, action) => {
        state.notes.unshift(action.payload);
      });
  },
});

export const {
  setFilters,
  clearFilters,
  setCurrentNote,
  selectNote,
  deselectNote,
  toggleSelectNote,
  selectAllNotes,
  deselectAllNotes,
  clearError,
} = notesSlice.actions;

export default notesSlice.reducer;