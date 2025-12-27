import React from 'react';
import { 
  UserIcon,
  EnvelopeIcon,
  CalendarIcon,
  DocumentTextIcon,
  FolderIcon,
  TagIcon
} from '@heroicons/react/24/outline';
import { useAppSelector } from '../hooks/redux';

const ProfilePage: React.FC = () => {
  const { user } = useAppSelector(state => state.auth);
  const { notes } = useAppSelector(state => state.notes);
  const { notebooks } = useAppSelector(state => state.notebooks);
  const { tags } = useAppSelector(state => state.tags);

  const getInitials = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    return 'U';
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">
        Profile
      </h1>

      <div className="space-y-6">
        {/* Profile Header */}
        <div className="card p-6">
          <div className="flex items-center space-x-6">
            {/* Avatar */}
            <div className="w-20 h-20 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
              <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                {getInitials()}
              </span>
            </div>

            {/* User Info */}
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                {user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : 'User'}
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-1">
                @{user?.username || 'username'}
              </p>
              <p className="text-gray-600 dark:text-gray-400">
                {user?.email || 'email@example.com'}
              </p>
            </div>
          </div>
        </div>

        {/* Account Details */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <UserIcon className="w-5 h-5 mr-2" />
            Account Information
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                  First Name
                </label>
                <p className="text-gray-900 dark:text-white font-medium">
                  {user?.firstName || 'Not provided'}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                  Last Name
                </label>
                <p className="text-gray-900 dark:text-white font-medium">
                  {user?.lastName || 'Not provided'}
                </p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                  Username
                </label>
                <p className="text-gray-900 dark:text-white font-medium">
                  {user?.username || 'Not provided'}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                  Email Address
                </label>
                <p className="text-gray-900 dark:text-white font-medium">
                  {user?.email || 'Not provided'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <CalendarIcon className="w-5 h-5 mr-2" />
            Your Activity
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <DocumentTextIcon className="w-8 h-8 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {notes.length}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Notes Created
              </div>
            </div>
            
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <FolderIcon className="w-8 h-8 text-green-600 dark:text-green-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                {notebooks.length}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Notebooks
              </div>
            </div>
            
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <TagIcon className="w-8 h-8 text-purple-600 dark:text-purple-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {tags.length}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Tags
              </div>
            </div>
          </div>
        </div>

        {/* Account Status */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <EnvelopeIcon className="w-5 h-5 mr-2" />
            Account Status
          </h3>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-700 dark:text-gray-300">Account Type</span>
              <span className="px-3 py-1 bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400 rounded-full text-sm font-medium">
                Free Account
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-gray-700 dark:text-gray-300">Email Verified</span>
              <span className="px-3 py-1 bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400 rounded-full text-sm font-medium">
                Verified
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-gray-700 dark:text-gray-300">Member Since</span>
              <span className="text-gray-900 dark:text-white font-medium">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Recently'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;