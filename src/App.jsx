
import { useState, useEffect } from 'react';
import './App.css';
import AISimplifier from "./component/AISimplifier";
import Navbar from './component/navbar';
import Header from './component/header';
import TaskList from './component/tasklist';
import TaskForm from './component/taskform';

const API_URL = 'http://localhost:5000/api/items';


async function authFetch(url, options = {}) {
  const token = sessionStorage.getItem('token');

  if (!token) {
    window.location.href = '/register.html';
    throw new Error('Please log in first.');
  }

  const response = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`
    }
  });

  if (response.status === 401) {
    sessionStorage.removeItem('token');
    window.location.href = '/register.html';
    throw new Error('Session expired.');
  }

  return response;
}

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  // DAILY MOTIVATION
const [quote, setQuote] = useState(null);
const [quoteLoading, setQuoteLoading] = useState(false);
const [quoteError, setQuoteError] = useState('');

  // LOAD TASKS
  async function loadTasks() {
    try {
      setLoading(true);

      const response = await authFetch(API_URL);

      if (!response.ok) {
        throw new Error('Failed to load tasks');
      }

      const data = await response.json();

      setTasks(data);
      setError('');
    } catch (err) {
      console.error('Load tasks error:', err);
      setError('Could not connect to the backend.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const page = new URLSearchParams(
      window.location.search
    ).get('page');

    if (page !== 'ai-tool') {
      loadTasks();
    }
  }, []);
  // GET RANDOM QUOTE
async function getQuote() {
  try {
    setQuoteLoading(true);
    setQuoteError('');

    const response = await fetch(
      'http://localhost:5000/api/quote'
    );

    if (!response.ok) {
      throw new Error('Failed to load quote');
    }

    const data = await response.json();

    setQuote(data);

  } catch (err) {
    console.error('Quote error:', err);
    setQuoteError('Could not load a quote. Please try again.');
  } finally {
    setQuoteLoading(false);
  }
}

  // CREATE AND UPDATE TASKS
  async function saveTask(taskData) {
    try {
      const isEditing = Boolean(editingTask);

      const url = isEditing
        ? `${API_URL}/${editingTask.id}`
        : API_URL;

      const response = await authFetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(taskData)
      });

      console.log('Save response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Could not save task');
      }

      const contentType = response.headers.get('content-type');
      let savedTask;

      if (contentType && contentType.includes('application/json')) {
        savedTask = await response.json();
      } else {
        savedTask = {
          ...taskData,
          id: editingTask ? editingTask.id : Date.now()
        };
      }

      console.log('Save response data:', savedTask);

      if (isEditing) {
        setTasks(prevTasks =>
          prevTasks.map(task =>
            task.id === savedTask.id ? savedTask : task
          )
        );
      } else {
        setTasks(prevTasks => [...prevTasks, savedTask]);
      }

      setShowForm(false);
      setEditingTask(null);
      setError('');

    } catch (err) {
      console.error('Save task error:', err);
      setError(err.message || 'Could not save task. Please try again.');
    }
  }

  // EDIT TASK
  function editTask(task) {
    setEditingTask(task);
    setShowForm(true);
  }

  // DELETE TASK
  async function deleteTask(id) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this task?'
    );

    if (!confirmed) return;

    try {
      const response = await authFetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      });

      console.log('Delete response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Could not delete task');
      }

      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const result = await response.json();
        console.log('Delete response data:', result);
      }

      setTasks(prevTasks =>
        prevTasks.filter(task => task.id !== id)
      );

      setError('');

    } catch (err) {
      console.error('Delete task error:', err);
      setError(err.message || 'Could not delete task. Please try again.');
    }
  }

  // SEARCH AND FILTER
  const filteredTasks = tasks.filter(task => {
    const matchesSearch =
      task.title.toLowerCase().includes(search.toLowerCase()) ||
      (task.description || '').toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      filter === 'All' || task.status === filter;

    return matchesSearch && matchesStatus;
  });
  const page = new URLSearchParams(
  window.location.search
).get("page");


if (page === "ai-tool") {
  const embedded = new URLSearchParams(
    window.location.search
  ).get("embed") === "true";

  return (
    <>
      {!embedded && <Navbar />}
      <AISimplifier />
    </>
  );
}


  return (
    <>
      <Navbar />
      <div className="container">
        <Header
          onAddTask={() => {
            setEditingTask(null);
            setShowForm(true);
          }}
        />

        {/* SEARCH AND FILTER */}
        <div className="filters">
          <input
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
        {/* DAILY MOTIVATION */}
<div className="quote-section">
  <h2>Daily Motivation</h2>

  <button onClick={getQuote}>
    Get a Quote
  </button>

  {quoteLoading && <p>Loading quote...</p>}

  {quoteError && (
    <p className="error">{quoteError}</p>
  )}

  {quote && !quoteLoading && (
    <div>
      <p>"{quote.quote}"</p>
      <p>— {quote.author}</p>
    </div>
  )}
</div>

        {/* LOADING */}
        {loading && <p>Loading tasks...</p>}

        {/* ERROR */}
        {error && (
          <p className="error">{error}</p>
        )}

        {/* TASK LIST */}
        {!loading && !error && (
          <TaskList
            tasks={filteredTasks}
            onEdit={editTask}
            onDelete={deleteTask}
          />
        )}
      </div>

      {/* TASK FORM */}
      {showForm && (
        <TaskForm
          key={editingTask ? editingTask.id : 'new'}
          initialTask={editingTask}
          onSave={saveTask}
          onCancel={() => {
            setShowForm(false);
            setEditingTask(null);
          }}
        />
      )}

      {/* FOOTER */}
      <footer>
        <h3>ReadAble</h3>
        <p>
          Inclusive learning with the help of technology and AI.
        </p>
        <p>© 2026 ReadAble</p>
      </footer>
    </>
  );
}

export default App;