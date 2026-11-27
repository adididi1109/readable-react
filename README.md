# ReadAble – React Learning Tasks App
## Lab 6 – REST API, External Data and AI Integration

### Part 1 – REST API

The project uses a Node.js and Express backend to manage tasks.

- GET /api/items – Retrieve all tasks.
- POST /api/items – Create a new task.
- PUT /api/items/:id – Update an existing task.
- DELETE /api/items/:id – Delete a task.

The backend includes input validation and appropriate HTTP status codes.

### Part 2 – External API

The project integrates the DummyJSON Quotes API to display motivational quotes.

- External API: https://dummyjson.com/quotes/random
- Backend endpoint: GET /api/quote
- Returned data: quote and author.
- API key: Not required.

### Part 3 – AI Text Simplifier

The AI Text Simplifier helps people with dyslexia understand complicated written information by rewriting text using simpler vocabulary.

- AI library: Transformers.js
- AI model: Xenova/flan-t5-small
- Backend endpoint: POST /api/simplify
- Environment variables: No AI access token is required.
- Features: Input validation, loading state, error handling and AI-generated text.
- Limitation: AI-generated text may contain inaccuracies.

### How to Run the Project

1. Install frontend dependencies using `npm install`.
2. Navigate to the server folder using `cd server`.
3. Install backend dependencies using `npm install`.
4. Start the backend using `node server.js`.
5. Open another terminal in the main project folder.
6. Start the frontend using `npm run dev`.
7. Open http://localhost:5173.

The backend runs on port 5000. The AI model is downloaded automatically during the first AI request.



## About the Project
ReadAble is a dyslexia-friendly learning task management application built with React.

## Features
- Create new learning tasks
- Read and display tasks
- Edit existing tasks
- Delete tasks
- Search tasks
- Filter tasks by status
- Save tasks using localStorage

## Technologies Used
- React
- JavaScript
- HTML
- CSS
- Vite
- Git and GitHub

## React Concepts
- Functional Components
- Props
- useState
- useEffect
- Array map()
- CRUD Operations
- localStorage

## Installation

```bash
npm install
npm run dev
```

## GitHub Repository
https://github.com/adididi1109/readable-react
