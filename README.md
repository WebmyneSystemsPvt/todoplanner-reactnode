# Todo Planner Application

A full-stack todo management application with a modern React frontend and Node.js/Express backend with MongoDB.

## 🌟 Features

### Frontend
- Create, edit, and delete todos
- Mark todos as completed/pending
- Download todos as PDF
- Responsive design with Bootstrap 5
- Form validation with React Hook Form and Yup

### Backend
- RESTful API with Express.js
- MongoDB database with Mongoose ODM
- PDF generation for todo items
- Comprehensive error handling
- Request logging
- Environment-based configuration

## 🚀 Prerequisites

### For Development
- Node.js (v16 or higher recommended)
- npm or yarn package manager
- MongoDB (local or MongoDB Atlas)

## �️ MongoDB Setup

### Option 1: Local MongoDB Installation
1. Download and install MongoDB Community Server from [MongoDB's official website](https://www.mongodb.com/try/download/community)
2. Follow the installation instructions for your operating system
3. Start the MongoDB service:
   - **Windows**: Run `net start MongoDB` (if installed as a service) or use MongoDB Compass GUI
   - **macOS/Linux**: Run `sudo systemctl start mongod` or `brew services start mongodb-community`
4. Verify installation by running `mongod --version`

### Option 2: MongoDB Atlas (Cloud)
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Create a free account or sign in
3. Create a new cluster (choose the free tier)
4. Create a database user with read/write access
5. Add your current IP address to the IP whitelist
6. Get your connection string from the "Connect" button

### MongoDB Compass (Optional but Recommended)
- Download and install [MongoDB Compass](https://www.mongodb.com/try/download/compass) for a GUI to manage your databases

## ️ Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd todoPlanner
```

### 2. Install Dependencies

#### Option 1: Install all dependencies at once (Recommended)
```bash
# This will install root, backend, and frontend dependencies
npm run install:all

# Copy environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

#### Option 2: Install dependencies separately
```bash
# Install root dependencies (including concurrently)
npm install

# Install backend dependencies and copy environment file
npm run install:backend
cp backend/.env.example backend/.env

# Install frontend dependencies and copy environment file
npm run install:frontend
cp frontend/.env.example frontend/.env
```

### 3. Configure Environment Variables

#### Backend (backend/.env)
```env
PORT=5000
# For local MongoDB (default)
MONGODB_URI=mongodb://localhost:27017/todoPlanner
# For MongoDB Atlas (replace with your connection string)
# MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/todoPlanner
NODE_ENV=development
```

#### Frontend (frontend/.env)
```env
VITE_API_URL=http://localhost:5000/api
```

## 🏃‍♂️ Running the Application

### Option 1: Using Concurrently (Recommended)
From the root directory, run:
```bash
npm run dev
```
This will start both the backend and frontend servers simultaneously.

### Option 2: Run Servers Separately
If you prefer to run them separately:

1. Start the backend server:
   ```bash
   cd backend
   npm run dev
   ```

2. In a new terminal, start the frontend development server:
   ```bash
   cd frontend
   npm run dev
   ```

### Access the Application
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`

## 📚 Documentation

For more detailed information about each part of the application, please refer to:
- [Frontend Documentation](./frontend/README.md)
- [Backend Documentation](./backend/README.md)

## 📦 Tech Stack

### Frontend
- React 18
- Vite
- React Router DOM
- Bootstrap 5
- React Hook Form + Yup
- Axios

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- PDFKit
- CORS
- dotenv

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
