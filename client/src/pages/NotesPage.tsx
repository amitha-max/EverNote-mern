import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  PlusIcon, 
  MagnifyingGlassIcon,
  FunnelIcon,
  Squares2X2Icon,
  ListBulletIcon,
  StarIcon,
  ArchiveBoxIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { 
  fetchNotes, 
  setFilters, 
  toggleSelectNote,
  selectAllNotes,
  deselectAllNotes,
  deleteNote,
  toggleArchiveNote,
  updateNote
} from '../store/slices/notesSlice';
import { setCurrentView } from '../store/slices/uiSlice';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

const NotesPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  
  const { notes, filters, selectedNotes, isLoading } = useAppSelector(state => state.notes);
  const { notebooks } = useAppSelector(state => state.notebooks);
  const { currentView } = useAppSelector(state => state.ui);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    dispatch(fetchNotes({}));
  }, [dispatch]);

  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      dispatch(setFilters({ search: searchQuery }));
      dispatch(fetchNotes({}));
    }, 300);

    return () => clearTimeout(delayedSearch);
  }, [searchQuery, dispatch]);

  const handleFilterChange = (newFilters: any) => {
    dispatch(setFilters(newFilters));
    dispatch(fetchNotes({}));
  };

  const handleToggleFavorite = async (noteId: string, isFavorite: boolean) => {
    try {
      await dispatch(updateNote({ 
        id: noteId, 
        data: { isFavorite: !isFavorite } as any 
      }));
      toast.success(isFavorite ? 'Removed from favorites' : 'Added to favorites');
      // Refresh notes to show updated state
      dispatch(fetchNotes({}));
    } catch (error) {
      toast.error('Failed to update favorite');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedNotes.length === 0) return;
    
    if (window.confirm(`Delete ${selectedNotes.length} selected notes?`)) {
      try {
        await Promise.all(selectedNotes.map(id => dispatch(deleteNote(id))));
        dispatch(deselectAllNotes());
        toast.success('Notes deleted successfully');
      } catch (error) {
        toast.error('Failed to delete notes');
      }
    }
  };

  const handleBulkArchive = async () => {
    if (selectedNotes.length === 0) return;
    
    try {
      await Promise.all(selectedNotes.map(id => dispatch(toggleArchiveNote(id))));
      dispatch(deselectAllNotes());
      toast.success('Notes archived successfully');
    } catch (error) {
      toast.error('Failed to archive notes');
    }
  };

  const NoteCard = ({ note }: { note: any }) => (
    <div 
      className={`note-card ${selectedNotes.includes(note.id) ? 'selected' : ''}`}
      onClick={() => navigate(`/notes/${note.id}`)}
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-medium text-gray-900 dark:text-white truncate flex-1">
          {note.title}
        </h3>
        <div className="flex items-center space-x-1 ml-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              dispatch(toggleSelectNote(note.id));
            }}
            className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
          >
            <input
              type="checkbox"
              checked={selectedNotes.includes(note.id)}
              onChange={() => {}}
              className="rounded"
            />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleToggleFavorite(note.id, note.isFavorite);
            }}
            className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
          >
            {note.isFavorite ? (
              <StarIconSolid className="w-4 h-4 text-yellow-500" />
            ) : (
              <StarIcon className="w-4 h-4 text-gray-400" />
            )}
          </button>
        </div>
      </div>
      
      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3 mb-3">
        {note.excerpt || 'No content'}
      </p>
      
      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
        <span>
          {formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true })}
        </span>
        <div className="flex items-center space-x-2">
          {note.notebook && (
            <span 
              className="px-2 py-1 rounded-full text-xs"
              style={{
                backgroundColor: `${note.notebook.color}20`,
                color: note.notebook.color
              }}
            >
              {note.notebook.title}
            </span>
          )}
          <span className={`priority-${note.priority} px-2 py-1 rounded-full text-xs`}>
            {note.priority}
          </span>
        </div>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Notes ({notes.length})
          </h1>
          <Link to="/notes/new" className="btn-primary">
            <PlusIcon className="w-4 h-4 mr-2" />
            New Note
          </Link>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-10"
            />
          </div>
          
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn-secondary"
          >
            <FunnelIcon className="w-4 h-4 mr-2" />
            Filters
          </button>

          <div className="flex items-center space-x-1">
            <button
              onClick={() => dispatch(setCurrentView('list'))}
              className={`p-2 rounded ${currentView === 'list' ? 'bg-primary-100 text-primary-600' : 'text-gray-400'}`}
            >
              <ListBulletIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => dispatch(setCurrentView('grid'))}
              className={`p-2 rounded ${currentView === 'grid' ? 'bg-primary-100 text-primary-600' : 'text-gray-400'}`}
            >
              <Squares2X2Icon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <select
                value={filters.notebook || ''}
                onChange={(e) => handleFilterChange({ notebook: e.target.value || undefined })}
                className="input"
              >
                <option value="">All Notebooks</option>
                {notebooks.map(notebook => (
                  <option key={notebook.id} value={notebook.id}>
                    {notebook.title}
                  </option>
                ))}
              </select>

              <select
                value={filters.priority || ''}
                onChange={(e) => handleFilterChange({ priority: e.target.value || undefined })}
                className="input"
              >
                <option value="">All Priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>

              <select
                value={filters.status || ''}
                onChange={(e) => handleFilterChange({ status: e.target.value || undefined })}
                className="input"
              >
                <option value="">All Status</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>

              <select
                value={filters.sortBy || 'updatedAt'}
                onChange={(e) => handleFilterChange({ sortBy: e.target.value })}
                className="input"
              >
                <option value="updatedAt">Last Modified</option>
                <option value="createdAt">Created Date</option>
                <option value="title">Title</option>
                <option value="priority">Priority</option>
              </select>
            </div>
          </div>
        )}

        {/* Bulk Actions */}
        {selectedNotes.length > 0 && (
          <div className="mt-4 flex items-center justify-between p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
            <span className="text-sm text-primary-700 dark:text-primary-300">
              {selectedNotes.length} notes selected
            </span>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => {
                  const noteIds = notes.map(n => n.id);
                  dispatch(selectAllNotes(noteIds));
                }}
                className="text-sm text-primary-600 hover:text-primary-500"
              >
                Select All
              </button>
              <button
                onClick={() => dispatch(deselectAllNotes())}
                className="text-sm text-primary-600 hover:text-primary-500"
              >
                Deselect All
              </button>
              <button
                onClick={handleBulkArchive}
                className="btn-secondary"
              >
                <ArchiveBoxIcon className="w-4 h-4 mr-1" />
                Archive
              </button>
              <button
                onClick={handleBulkDelete}
                className="btn-secondary text-red-600"
              >
                <TrashIcon className="w-4 h-4 mr-1" />
                Delete
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Notes Grid/List */}
      <div className="flex-1 p-6 overflow-auto">
        {notes.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <PlusIcon className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No notes yet
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Create your first note to get started
            </p>
            <Link to="/notes/new" className="btn-primary">
              Create Note
            </Link>
          </div>
        ) : (
          <div className={
            currentView === 'grid' 
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
              : 'space-y-4'
          }>
            {notes.map(note => (
              <NoteCard key={note.id} note={note} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotesPage;