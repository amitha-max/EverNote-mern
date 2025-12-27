import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  PlusIcon, 
  FolderIcon,
  PencilIcon,
  TrashIcon,
  ArchiveBoxIcon
} from '@heroicons/react/24/outline';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { 
  fetchNotebooks, 
  createNotebook, 
  updateNotebook, 
  deleteNotebook,
  toggleArchiveNotebook
} from '../store/slices/notebooksSlice';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

const NotebooksPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { notebooks, isLoading } = useAppSelector(state => state.notebooks);
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingNotebook, setEditingNotebook] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    color: '#3B82F6',
    icon: 'folder',
    tags: []
  });

  useEffect(() => {
    dispatch(fetchNotebooks({}));
  }, [dispatch]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      toast.error('Please enter a title');
      return;
    }

    try {
      if (editingNotebook) {
        await dispatch(updateNotebook({ id: editingNotebook.id, data: formData }));
        toast.success('Notebook updated successfully');
      } else {
        await dispatch(createNotebook(formData));
        toast.success('Notebook created successfully');
      }
      
      setShowCreateModal(false);
      setEditingNotebook(null);
      setFormData({ title: '', description: '', color: '#3B82F6', icon: 'folder', tags: [] });
    } catch (error) {
      toast.error('Failed to save notebook');
    }
  };

  const handleEdit = (notebook: any) => {
    setEditingNotebook(notebook);
    setFormData({
      title: notebook.title,
      description: notebook.description || '',
      color: notebook.color,
      icon: notebook.icon,
      tags: notebook.tags || []
    });
    setShowCreateModal(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this notebook?')) {
      try {
        await dispatch(deleteNotebook(id));
        toast.success('Notebook deleted successfully');
      } catch (error) {
        toast.error('Failed to delete notebook');
      }
    }
  };

  const handleArchive = async (id: string) => {
    try {
      await dispatch(toggleArchiveNotebook(id));
      toast.success('Notebook archived successfully');
    } catch (error) {
      toast.error('Failed to archive notebook');
    }
  };

  const colors = [
    '#3B82F6', '#EF4444', '#10B981', '#F59E0B', 
    '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Notebooks ({notebooks.length})
        </h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary"
        >
          <PlusIcon className="w-4 h-4 mr-2" />
          New Notebook
        </button>
      </div>

      {/* Notebooks Grid */}
      {notebooks.length === 0 ? (
        <div className="text-center py-12">
          <FolderIcon className="w-24 h-24 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No notebooks yet
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            Create your first notebook to organize your notes
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary"
          >
            Create Notebook
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {notebooks.map(notebook => (
            <div key={notebook.id} className="card p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div 
                  className="w-12 h-12 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${notebook.color}20` }}
                >
                  <FolderIcon 
                    className="w-6 h-6" 
                    style={{ color: notebook.color }}
                  />
                </div>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => handleEdit(notebook)}
                    className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                  >
                    <PencilIcon className="w-4 h-4 text-gray-500" />
                  </button>
                  <button
                    onClick={() => handleArchive(notebook.id)}
                    className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                  >
                    <ArchiveBoxIcon className="w-4 h-4 text-gray-500" />
                  </button>
                  <button
                    onClick={() => handleDelete(notebook.id)}
                    className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                  >
                    <TrashIcon className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              </div>
              
              <Link to={`/notebooks/${notebook.id}`}>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2 hover:text-primary-600">
                  {notebook.title}
                </h3>
              </Link>
              
              {notebook.description && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                  {notebook.description}
                </p>
              )}
              
              <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                <span>{notebook.notesCount || 0} notes</span>
                <span>
                  {new Date(notebook.updatedAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {showCreateModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {editingNotebook ? 'Edit Notebook' : 'Create New Notebook'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="input"
                  placeholder="Enter notebook title"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description (optional)
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input"
                  rows={3}
                  placeholder="Enter notebook description"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Color
                </label>
                <div className="flex space-x-2">
                  {colors.map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData({ ...formData, color })}
                      className={`w-8 h-8 rounded-full border-2 ${
                        formData.color === color ? 'border-gray-400' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingNotebook(null);
                    setFormData({ title: '', description: '', color: '#3B82F6', icon: 'folder', tags: [] });
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingNotebook ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotebooksPage;