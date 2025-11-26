# Todo Planner Frontend

A modern React-based todo management application built with Vite and Bootstrap.

## Features

- Create, edit, and delete todos
- Mark todos as completed/pending
- Download todos as PDF
- Responsive design with Bootstrap
- Form validation with React Hook Form

## Tech Stack

- React 18
- Vite
- React Router DOM
- Bootstrap 5
- React Hook Form + Yup validation
- Axios for API calls

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn

## Installation

1. Clone the repository

```bash
git clone <repository-url>
cd todo-frontend
```

2. Install dependencies

```bash
npm install
```

3. Create environment file

```bash
cp .env.example .env
```

4. Configure environment variables

```env
VITE_API_URL=http://localhost:5000/api
```

## Development

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Build

Create production build:

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

## Project Structure

```
src/
├── components/          # Reusable components
│   ├── DeleteConfirmation.jsx
│   ├── Layout.jsx
│   ├── TodoForm.jsx
│   └── TodoList.jsx
├── pages/              # Page components
│   ├── AddTodo.jsx
│   ├── EditTodo.jsx
│   └── Home.jsx
├── router/             # Routing configuration
│   └── AppRouter.jsx
├── services/           # API services
│   ├── api.js
│   └── todoService.js
├── App.jsx
└── main.jsx
```

## API Integration

The app connects to a backend API with the following endpoints:

- `GET /api/todos` - Get all todos
- `POST /api/todos` - Create todo
- `PUT /api/todos/:id` - Update todo
- `DELETE /api/todos/:id` - Delete todo
- `GET /api/todos/:id/pdf` - Download PDF

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
