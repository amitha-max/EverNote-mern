import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  DocumentTextIcon,
  FolderIcon,
  TagIcon,
  PlusIcon,
  ClockIcon,
  StarIcon,
} from '@heroicons/react/24/outline';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { fetchNotes } from '../store/slices/notesSlice';
import { fetchNotebooks } from '../store/slices/notebooksSlice';
import { fetchTags } from '../store/slices/tagsSlice';
import { openModal } from '../store/slices/uiSlice';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import { formatDistanceToNow } from 'date-fns';

const DashboardPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);
  const { notes, isLoading: notesLoading } = useAppSelector((state) => state.notes);
  const { notebooks, isLoading: notebooksLoading } = useAppSelector((state) => state.notebooks);
  const { tags, isLoading: tagsLoading } = useAppSelector((state) => state.tags);

  useEffect(() => {
    // Fetch recent data for dashboard
    dispatch(fetchNotes({ limit: 5, sortBy: 'updatedAt', sortOrder: 'desc' }));
    dispatch(fetchNotebooks({}));
    dispatch(fetchTags({}));
  }, [dispatch]);

  const recentNotes = notes.slice(0, 5);
  const favoriteNotes = notes.filter(note => note.isFavorite).slice(0, 3);

  const stats = [
    {
      name: 'Total Notes',
      value: notes.length,
      icon: DocumentTextIcon,
      color: 'bg-blue-500',
      href: '/notes',
    },
    {
      name: 'Notebooks',
      value: notebooks.length,
      icon: FolderIcon,
      color: 'bg-green-500',
      href: '/notebooks',
    },
    {
      name: 'Tags',
      value: tags.length,
      icon: TagIcon,
      color: 'bg-purple-500',
      href: '/tags',
    },
  ];

  if (notesLoading || notebooksLoading || tagsLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Welcome back, {user?.firstName}!
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Here's what's happening with your notes today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {stats.map((stat) => (
          <Link
            key={stat.name}
            to={stat.href}
            className="card p-6 hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="flex items-center">
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {stat.name}
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stat.value}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Notes */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Recent Notes
            </h2>
            <Link
              to="/notes"
              className="text-sm text-primary-600 hover:text-primary-500 dark:text-primary-400"
            >
              View all
            </Link>
          </div>

          {recentNotes.length > 0 ? (
            <div className="space-y-3">
              {recentNotes.map((note) => (
                <Link
                  key={note.id}
                  to={`/notes/${note.id}`}
                  className="block p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {note.title}
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                        {note.excerpt}
                      </p>
                      <div className="flex items-center mt-2 space-x-2">
                        <ClockIcon className="w-3 h-3 text-gray-400" />
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true })}
                        </span>
                        {note.isFavorite && (
                          <StarIcon className="w-3 h-3 text-yellow-500" />
                        )}
                      </div>
                    </div>
                    {note.notebook && (
                      <span
                        className="ml-2 px-2 py-1 text-xs rounded-full"
                        style={{
                          backgroundColor: `${note.notebook.color}20`,
                          color: note.notebook.color,
                        }}
                      >
                        {note.notebook.title}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <DocumentTextIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                No notes yet. Create your first note to get started!
              </p>
              <Link
                to="/notes/new"
                className="btn-primary inline-flex items-center space-x-2"
              >
                <PlusIcon className="w-4 h-4" />
                <span>Create Note</span>
              </Link>
            </div>
          )}
        </div>

        {/* Favorite Notes */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Favorite Notes
            </h2>
            <Link
              to="/notes?favorite=true"
              className="text-sm text-primary-600 hover:text-primary-500 dark:text-primary-400"
            >
              View all
            </Link>
          </div>

          {favoriteNotes.length > 0 ? (
            <div className="space-y-3">
              {favoriteNotes.map((note) => (
                <Link
                  key={note.id}
                  to={`/notes/${note.id}`}
                  className="block p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <StarIcon className="w-4 h-4 text-yellow-500" />
                        <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {note.title}
                        </h3>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                        {note.excerpt}
                      </p>
                      <div className="flex items-center mt-2 space-x-2">
                        <ClockIcon className="w-3 h-3 text-gray-400" />
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <StarIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400">
                No favorite notes yet. Star some notes to see them here!
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/notes/new')}
            className="card p-4 hover:shadow-md transition-shadow cursor-pointer w-full text-left"
          >
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary-100 dark:bg-primary-900 rounded-lg">
                <PlusIcon className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">
                  Create Note
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Start writing a new note
                </p>
              </div>
            </div>
          </button>

          <button
            onClick={() => navigate('/notebooks')}
            className="card p-4 hover:shadow-md transition-shadow cursor-pointer w-full text-left"
          >
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                <FolderIcon className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">
                  Organize Notebooks
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Manage your collections
                </p>
              </div>
            </div>
          </button>

          <button
            onClick={() => navigate('/tags')}
            className="card p-4 hover:shadow-md transition-shadow cursor-pointer w-full text-left"
          >
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <TagIcon className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">
                  Manage Tags
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Organize with labels
                </p>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;