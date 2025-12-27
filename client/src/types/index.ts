export interface User {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  avatar?: string;
  bio?: string;
  isEmailVerified: boolean;
  preferences: UserPreferences;
  subscription: UserSubscription;
  notesCount?: number;
  createdAt: string;
  lastLogin?: string;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'auto';
  defaultView: 'list' | 'grid' | 'card';
  autoSave: boolean;
  notifications: {
    email: boolean;
    push: boolean;
  };
}

export interface UserSubscription {
  type: 'free' | 'premium' | 'business';
  expiresAt?: string;
  features: {
    maxNotes: number;
    maxStorage: number;
    collaborators: number;
  };
}

export interface Note {
  id: string;
  title: string;
  content: string;
  contentType: 'text' | 'markdown' | 'html';
  excerpt?: string;
  author: User;
  notebook?: Notebook;
  tags: Tag[];
  attachments: Attachment[];
  images: NoteImage[];
  links: NoteLink[];
  location?: NoteLocation;
  reminders: Reminder[];
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'draft' | 'published' | 'archived';
  isPublic: boolean;
  shareSettings: ShareSettings;
  collaborators: Collaborator[];
  comments: Comment[];
  version: number;
  history: NoteHistory[];
  metadata: NoteMetadata;
  isFavorite: boolean;
  isPinned: boolean;
  isArchived: boolean;
  archivedAt?: string;
  isDeleted: boolean;
  deletedAt?: string;
  lastViewedAt?: string;
  viewCount: number;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface Notebook {
  id: string;
  title: string;
  description?: string;
  color: string;
  icon: string;
  owner: User;
  collaborators: Collaborator[];
  isShared: boolean;
  shareSettings: ShareSettings;
  settings: NotebookSettings;
  tags: Tag[];
  isArchived: boolean;
  archivedAt?: string;
  isDeleted: boolean;
  deletedAt?: string;
  position: number;
  notesCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  description?: string;
  owner: User;
  isSystem: boolean;
  parent?: Tag;
  children: Tag[];
  usage: {
    count: number;
    lastUsed?: string;
  };
  isArchived: boolean;
  position: number;
  notesCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Attachment {
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
  url: string;
  cloudinaryId?: string;
  uploadedAt: string;
}

export interface NoteImage {
  url: string;
  cloudinaryId?: string;
  caption?: string;
  alt?: string;
  width?: number;
  height?: number;
}

export interface NoteLink {
  url: string;
  title?: string;
  description?: string;
  image?: string;
  domain?: string;
}

export interface NoteLocation {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude]
  address?: string;
  placeName?: string;
}

export interface Reminder {
  date: string;
  type: 'notification' | 'email';
  isCompleted: boolean;
  completedAt?: string;
}

export interface ShareSettings {
  allowComments: boolean;
  allowDownload: boolean;
  shareLink?: string;
  password?: string;
  expiresAt?: string;
}

export interface Collaborator {
  user: User;
  role: 'viewer' | 'editor' | 'admin';
  addedAt: string;
}

export interface Comment {
  id: string;
  author: User;
  content: string;
  createdAt: string;
  isResolved: boolean;
  replies: CommentReply[];
}

export interface CommentReply {
  id: string;
  author: User;
  content: string;
  createdAt: string;
}

export interface NoteHistory {
  version: number;
  content: string;
  title: string;
  modifiedBy: User;
  modifiedAt: string;
  changeType: 'created' | 'updated' | 'restored';
}

export interface NoteMetadata {
  wordCount: number;
  readingTime: number;
  language: string;
  source: 'web' | 'mobile' | 'desktop' | 'api' | 'import';
  sourceUrl?: string;
}

export interface NotebookSettings {
  defaultNoteTemplate?: string;
  autoSort: 'created' | 'updated' | 'title' | 'manual';
  viewMode: 'list' | 'grid' | 'card';
}

// API Response Types
export interface ApiResponse<T> {
  message?: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    current: number;
    pages: number;
    total: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

// Filter and Search Types
export interface NoteFilters {
  search?: string;
  notebook?: string;
  tags?: string[];
  status?: Note['status'];
  priority?: Note['priority'];
  isArchived?: boolean;
  isFavorite?: boolean;
  sortBy?: 'createdAt' | 'updatedAt' | 'title' | 'priority';
  sortOrder?: 'asc' | 'desc';
}

export interface NotebookFilters {
  search?: string;
  includeArchived?: boolean;
}

export interface TagFilters {
  search?: string;
  popular?: boolean;
}

// UI State Types
export interface UIState {
  theme: 'light' | 'dark';
  sidebarCollapsed: boolean;
  currentView: 'list' | 'grid' | 'card';
  selectedNotes: string[];
  isLoading: boolean;
  error?: string;
}

export interface ModalState {
  isOpen: boolean;
  type?: 'create' | 'edit' | 'delete' | 'share';
  data?: any;
}

// Form Types
export interface NoteFormData {
  title: string;
  content: string;
  contentType: Note['contentType'];
  notebook?: string;
  tags: string[];
  priority: Note['priority'];
  status: Note['status'];
  isPublic: boolean;
  reminders: Omit<Reminder, 'isCompleted' | 'completedAt'>[];
}

export interface NotebookFormData {
  title: string;
  description?: string;
  color: string;
  icon: string;
  tags: string[];
}

export interface TagFormData {
  name: string;
  color: string;
  description?: string;
}

// Socket Events
export interface SocketEvents {
  'note-updated': (data: { noteId: string; notebookId: string; changes: Partial<Note> }) => void;
  'note-changed': (data: { noteId: string; notebookId: string; changes: Partial<Note> }) => void;
  'join-notebook': (notebookId: string) => void;
}