import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import toast from 'react-hot-toast';
import { 
  ArrowLeftIcon, 
  TrashIcon,
  ArchiveBoxIcon 
} from '@heroicons/react/24/outline';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { 
  createNote, 
  updateNote, 
  fetchNote, 
  deleteNote,
  toggleArchiveNote 
} from '../store/slices/notesSlice';
import { fetchNotebooks } from '../store/slices/notebooksSlice';
import { fetchTags } from '../store/slices/tagsSlice';
import LoadingSpinner from '../components/UI/LoadingSpinner';

const NoteEditorPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  
  const { currentNote, isCreating, isUpdating } = useAppSelector(state => state.notes);
  const { notebooks } = useAppSelector(state => state.notebooks);
  const { tags } = useAppSelector(state => state.tags);
  
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [selectedNotebook, setSelectedNotebook] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');

  const isEditing = !!id;

  useEffect(() => {
    dispatch(fetchNotebooks({}));
    dispatch(fetchTags({}));
    
    if (isEditing && id) {
      dispatch(fetchNote(id));
    } else {
      // Reset form for new note
      setTitle('');
      setContent('');
      setSelectedNotebook('');
      setSelectedTags([]);
      setPriority('medium');
    }
  }, [dispatch, id, isEditing]);

  useEffect(() => {
    if (currentNote && isEditing) {
      setTitle(currentNote.title);
      setContent(currentNote.content);
      setSelectedNotebook(currentNote.notebook?.id || '');
      setSelectedTags(currentNote.tags.map(tag => tag.id));
      setPriority(currentNote.priority);
    }
  }, [currentNote, isEditing]);

  const handleSave = async () => {
    if (!title.trim()) {
      toast.error('Please enter a title');
      return;
    }

    const noteData = {
      title: title.trim(),
      content,
      contentType: 'html' as const,
      notebook: selectedNotebook || undefined,
      tags: selectedTags,
      priority,
      status: 'draft' as const,
      isPublic: false,
      reminders: []
    };

    try {
      if (isEditing && id) {
        await dispatch(updateNote({ id, data: noteData }));
        toast.success('Note updated successfully');
        // Stay on the same page after update
      } else {
        const result = await dispatch(createNote(noteData));
        if (createNote.fulfilled.match(result)) {
          toast.success('Note created successfully');
          navigate(`/notes/${result.payload.id}`);
        }
      }
    } catch (error) {
      toast.error('Failed to save note');
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        await dispatch(deleteNote(id));
        toast.success('Note deleted');
        navigate('/notes');
      } catch (error) {
        toast.error('Failed to delete note');
      }
    }
  };

  const handleArchive = async () => {
    if (!id) return;
    
    try {
      await dispatch(toggleArchiveNote(id));
      toast.success(currentNote?.isArchived ? 'Note unarchived' : 'Note archived');
    } catch (error) {
      toast.error('Failed to archive note');
    }
  };

  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'color': [] }, { 'background': [] }],
      ['link', 'image'],
      ['clean']
    ],
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/notes')}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
            >
              <ArrowLeftIcon className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
              {isEditing ? 'Edit Note' : 'New Note'}
            </h1>
          </div>
          
          <div className="flex items-center space-x-2">
            {isEditing && (
              <>
                <button
                  onClick={handleArchive}
                  className="btn-ghost"
                  title="Archive"
                >
                  <ArchiveBoxIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={handleDelete}
                  className="btn-ghost text-red-600"
                  title="Delete"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </>
            )}
            <button
              onClick={handleSave}
              disabled={isCreating || isUpdating}
              className="btn-primary"
            >
              {(isCreating || isUpdating) ? (
                <LoadingSpinner size="sm" color="white" />
              ) : (
                'Save'
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 flex">
        {/* Main Editor */}
        <div className="flex-1 flex flex-col">
          {/* Title */}
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <input
              type="text"
              placeholder="Note title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-2xl font-bold bg-transparent border-none outline-none text-gray-900 dark:text-white placeholder-gray-500"
            />
          </div>

          {/* Content Editor */}
          <div className="flex-1 p-6">
            <ReactQuill
              theme="snow"
              value={content}
              onChange={setContent}
              modules={modules}
              placeholder="Start writing your note..."
              className="h-full"
            />
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-80 bg-gray-50 dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 p-6">
          <div className="space-y-6">
            {/* Notebook */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Notebook
              </label>
              <select
                value={selectedNotebook}
                onChange={(e) => setSelectedNotebook(e.target.value)}
                className="input"
              >
                <option value="">No notebook</option>
                {notebooks.map(notebook => (
                  <option key={notebook.id} value={notebook.id}>
                    {notebook.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="input"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Tags
              </label>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {tags.map(tag => (
                  <label key={tag.id} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={selectedTags.includes(tag.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedTags([...selectedTags, tag.id]);
                        } else {
                          setSelectedTags(selectedTags.filter(id => id !== tag.id));
                        }
                      }}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                      {tag.name}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NoteEditorPage;