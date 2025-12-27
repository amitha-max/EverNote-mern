# Evernote Clone - Professional MERN Stack Notes Application

A full-featured notes application built with the MERN stack, featuring Evernote-like functionality including rich text editing, notebooks, tags, collaboration, and more.

## 🚀 Features

### Core Features
- **User Authentication & Authorization** - JWT-based auth with email verification
- **Rich Text Editor** - Quill.js integration for advanced note editing
- **Notebooks & Organization** - Organize notes into collections
- **Tags System** - Flexible tagging with hierarchical support
- **Search & Filtering** - Full-text search across notes and metadata
- **Real-time Collaboration** - Socket.io for live editing and updates

### Advanced Features
- **File Attachments** - Upload and manage files with Cloudinary
- **Note History & Versioning** - Track changes and restore previous versions
- **Sharing & Permissions** - Share notes and notebooks with different access levels
- **Reminders & Notifications** - Set reminders and get email notifications
- **Dark/Light Theme** - Responsive design with theme switching
- **Mobile Responsive** - Works seamlessly on all devices

### Professional Features
- **Data Export/Import** - Backup and migrate your notes
- **Advanced Search** - Filter by date, tags, notebooks, and content
- **Bulk Operations** - Select and manage multiple notes at once
- **Keyboard Shortcuts** - Power user features for efficiency
- **Offline Support** - PWA capabilities for offline access

## 🛠 Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database with Mongoose ODM
- **JWT** - Authentication tokens
- **Socket.io** - Real-time communication
- **Cloudinary** - File storage and management
- **Nodemailer** - Email notifications
- **bcryptjs** - Password hashing

### Frontend
- **React 18** - UI library with TypeScript
- **Redux Toolkit** - State management
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first styling
- **Headless UI** - Accessible components
- **React Hook Form** - Form handling
- **React Quill** - Rich text editor
- **Framer Motion** - Animations

## 📦 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone the Repository
\`\`\`bash
git clone <repository-url>
cd evernote-clone
\`\`\`

### 2. Install Dependencies

#### Install root dependencies
\`\`\`bash
npm install
\`\`\`

#### Install server dependencies
\`\`\`bash
cd server
npm install
\`\`\`

#### Install client dependencies
\`\`\`bash
cd ../client
npm install
\`\`\`

### 3. Environment Configuration

#### Server Environment (.env in /server)
\`\`\`env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/evernote-clone
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
JWT_EXPIRE=30d

# Cloudinary Configuration (for image uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email Configuration (for notifications)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Client URL
CLIENT_URL=http://localhost:3000
\`\`\`

#### Client Environment (.env in /client)
\`\`\`env
REACT_APP_API_URL=http://localhost:5000/api
\`\`\`

### 4. Database Setup

#### Option 1: Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service
3. The application will create the database automatically

#### Option 2: MongoDB Atlas
1. Create a MongoDB Atlas account
2. Create a new cluster
3. Get the connection string
4. Update MONGODB_URI in server/.env

### 5. Cloudinary Setup (Optional but Recommended)
1. Create a Cloudinary account
2. Get your cloud name, API key, and API secret
3. Update the Cloudinary configuration in server/.env

### 6. Email Setup (Optional)
1. For Gmail: Enable 2FA and create an app password
2. Update EMAIL_USER and EMAIL_PASS in server/.env

## 🚀 Running the Application

### Development Mode

#### Option 1: Run both client and server together (from root)
\`\`\`bash
npm run dev
\`\`\`

#### Option 2: Run separately

**Terminal 1 - Server:**
\`\`\`bash
cd server
npm run dev
\`\`\`

**Terminal 2 - Client:**
\`\`\`bash
cd client
npm start
\`\`\`

### Production Mode

#### Build the client
\`\`\`bash
cd client
npm run build
\`\`\`

#### Start the server
\`\`\`bash
cd server
npm start
\`\`\`

## 📱 Application URLs

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000/api
- **API Health Check:** http://localhost:5000/api/health

## 🔧 Available Scripts

### Root Directory
- \`npm run dev\` - Run both client and server in development
- \`npm run install-all\` - Install dependencies for both client and server
- \`npm run build\` - Build the client for production

### Server (/server)
- \`npm run dev\` - Start server with nodemon
- \`npm start\` - Start server in production
- \`npm test\` - Run tests

### Client (/client)
- \`npm start\` - Start development server
- \`npm run build\` - Build for production
- \`npm test\` - Run tests
- \`npm run eject\` - Eject from Create React App

## 📚 API Documentation

### Authentication Endpoints
- \`POST /api/auth/register\` - Register new user
- \`POST /api/auth/login\` - Login user
- \`GET /api/auth/me\` - Get current user
- \`PUT /api/auth/profile\` - Update user profile
- \`POST /api/auth/forgot-password\` - Request password reset
- \`POST /api/auth/reset-password/:token\` - Reset password

### Notes Endpoints
- \`GET /api/notes\` - Get all notes (with filtering)
- \`GET /api/notes/:id\` - Get single note
- \`POST /api/notes\` - Create new note
- \`PUT /api/notes/:id\` - Update note
- \`DELETE /api/notes/:id\` - Delete note (soft delete)
- \`POST /api/notes/:id/restore\` - Restore deleted note
- \`PATCH /api/notes/:id/archive\` - Archive/unarchive note

### Notebooks Endpoints
- \`GET /api/notebooks\` - Get all notebooks
- \`GET /api/notebooks/:id\` - Get single notebook
- \`POST /api/notebooks\` - Create new notebook
- \`PUT /api/notebooks/:id\` - Update notebook
- \`DELETE /api/notebooks/:id\` - Delete notebook

### Tags Endpoints
- \`GET /api/tags\` - Get all tags
- \`GET /api/tags/:id\` - Get single tag
- \`POST /api/tags\` - Create new tag
- \`PUT /api/tags/:id\` - Update tag
- \`DELETE /api/tags/:id\` - Delete tag

## 🎨 UI Components

### Layout Components
- **Layout** - Main application layout with sidebar and header
- **Sidebar** - Navigation sidebar with collapsible functionality
- **Header** - Top header with search, theme toggle, and user menu

### UI Components
- **LoadingSpinner** - Reusable loading indicator
- **Modal** - Accessible modal dialogs
- **Button** - Styled button variants
- **Input** - Form input components
- **Card** - Content containers

### Feature Components
- **NoteEditor** - Rich text editor for notes
- **NoteCard** - Note display component
- **NotebookCard** - Notebook display component
- **TagBadge** - Tag display component

## 🔒 Security Features

- **JWT Authentication** - Secure token-based authentication
- **Password Hashing** - bcrypt for secure password storage
- **Input Validation** - Server-side validation with express-validator
- **Rate Limiting** - API rate limiting to prevent abuse
- **CORS Configuration** - Proper cross-origin resource sharing
- **Helmet.js** - Security headers middleware

## 🚀 Deployment

### Backend Deployment (Heroku/Railway/DigitalOcean)
1. Set environment variables
2. Configure MongoDB Atlas
3. Deploy the server directory

### Frontend Deployment (Netlify/Vercel)
1. Build the client
2. Set REACT_APP_API_URL to your backend URL
3. Deploy the build directory

### Full Stack Deployment (Docker)
\`\`\`dockerfile
# Dockerfile example provided in repository
\`\`\`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

If you encounter any issues:

1. Check the console for error messages
2. Verify environment variables are set correctly
3. Ensure MongoDB is running
4. Check that all dependencies are installed
5. Review the API documentation

## 🔮 Future Enhancements

- [ ] Mobile app (React Native)
- [ ] Advanced collaboration features
- [ ] AI-powered note suggestions
- [ ] Voice notes and transcription
- [ ] Advanced analytics and insights
- [ ] Plugin system for extensions
- [ ] Advanced export formats (PDF, DOCX)
- [ ] Integration with third-party services

---

**Built with ❤️ using the MERN stack**