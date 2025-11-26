# Todo App Backend

A robust and scalable backend for a Todo application built with Node.js, Express, and MongoDB. This RESTful API provides all the necessary endpoints to manage your todos, including PDF generation for todo items.

## ✨ Features

- **RESTful API** - Follows REST architecture principles
- **MongoDB Integration** - Persistent storage with Mongoose ODM
- **PDF Generation** - Generate PDFs for todo items
- **Error Handling** - Comprehensive error handling and validation
- **CORS** - Cross-Origin Resource Sharing enabled
- **Logging** - Request logging with Morgan
- **Environment Configuration** - Easy configuration using .env files

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or later)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   cd todo-app-backend
   ```

2. Install dependencies:

   ```bash
   npm install
   # or
   yarn install
   ```

3. Create a `.env` file in the root directory and add your environment variables:

   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string
   NODE_ENV=development
   ```

4. Start the development server:

   ```bash
   npm run dev
   # or
   yarn dev
   ```

   The server will start on `http://localhost:5000` by default.

## 📚 API Endpoints

### Todos

- `GET /api/todos` - Get all todos
- `GET /api/todos/:id` - Get a single todo
- `POST /api/todos` - Create a new todo
- `PUT /api/todos/:id` - Update a todo
- `DELETE /api/todos/:id` - Delete a todo
- `GET /api/todos/:id/pdf` - Generate PDF for a todo

### Health Check

- `GET /health` - Check if the server is running

## 📦 Dependencies

- **express** - Web framework
- **mongoose** - MongoDB object modeling
- **cors** - Enable CORS
- **dotenv** - Environment variables
- **morgan** - HTTP request logger
- **pdfkit** - PDF generation

### Dev Dependencies

- **eslint** - Code linting
- **prettier** - Code formatting
- **nodemon** - Development server with auto-reload

## 🛠️ Project Structure

```
config/         # Database configuration
controllers/    # Route controllers
models/         # Mongoose models
routes/         # API routes
services/       # Business logic
utils/          # Utility functions and helpers
  errorHandler.js  # Error handling middleware
  pdfGenerator.js  # PDF generation utilities
server.js       # Application entry point
```

## 🔧 Environment Variables

| Variable    | Description               | Default     |
| ----------- | ------------------------- | ----------- |
| PORT        | Server port               | 5000        |
| MONGODB_URI | MongoDB connection string | -           |
| NODE_ENV    | Application environment   | development |

## 🧪 Testing

To run tests (when implemented):

```bash
npm test
# or
yarn test
```

## 🚀 Deployment

1. Set up a MongoDB database (local or MongoDB Atlas)
2. Configure environment variables in production
3. Build and start the application:
   ```bash
   npm install --production
   npm start
   ```

## 🤝 Contributing

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Express.js](https://expressjs.com/)
- [MongoDB](https://www.mongodb.com/)
- [Mongoose](https://mongoosejs.com/)
- [PDFKit](https://pdfkit.org/)

---
