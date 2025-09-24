import { useState, useEffect } from 'react';
import axios from 'axios';
import TaskForm from './features/TaskForm';
import FilterControls from './features/FilterControls';
import TaskItem from './features/TaskItem';
import Loading from './features/Loading'; 

interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
}

const API_URL = 'http://localhost:3001/tasks';

const App = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true); 
  const [filters, setFilters] = useState({
    status: 'all',
    priority: 'all',
    search: '',
  });

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setLoading(true);
        const res = await axios.get(API_URL);
        setTasks(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  const handleAdd = async (title: string, priority: 'low' | 'medium' | 'high') => {
    const newTask: Task = { id: Date.now().toString(), title, completed: false, priority };

    try {
      await axios.post(API_URL, newTask);
      setTasks([...tasks, newTask]);
    } catch (error) {
      console.error(error);
    }
  };

  const handleToggle = async (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;

    const updatedTask = { ...task, completed: !task.completed };

    try {
      await axios.put(`${API_URL}/${id}`, updatedTask);
      setTasks(tasks.map((t) => (t.id === id ? updatedTask : t)));
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      setTasks(tasks.filter((t) => t.id !== id));
    } catch (error) {
      console.error(error);
    }
  };

  const filteredTasks = tasks.filter((t) => {
    const matchStatus =
      filters.status === 'all' ||
      (filters.status === 'completed' && t.completed) ||
      (filters.status === 'active' && !t.completed);

    const matchPriority = filters.priority === 'all' || t.priority === filters.priority;
    const matchSearch = (t.title ?? '')
      .toLowerCase()
      .includes(filters.search.toLowerCase());

    return matchStatus && matchPriority && matchSearch;
  });

  const [editingTask, setEditingTask] = useState<Task | null>(null);

const handleEdit = (task: Task) => {
  setEditingTask(task);
};

const handleUpdate = async (id: string, title: string, priority: "low" | "medium" | "high") => {
  if (!title.trim()) {
    alert("ên công việc không được để trống");
    return;
  }
  if (tasks.some((t) => t.title.toLowerCase() === title.toLowerCase() && t.id !== id)) {
    alert("Tên công việc đã tồn tại");
    return;
  }
  if (!priority) {
    alert("Vui lòng chọn độ ưu tiên");
    return;
  }

  const updatedTask = { ...tasks.find((t) => t.id === id)!, title, priority };

  try {
    await axios.put(`${API_URL}/${id}`, updatedTask);
    setTasks(tasks.map((t) => (t.id === id ? updatedTask : t)));
    setEditingTask(null); 
  } catch (error) {
    console.error(error);
  }

  return (
    <div className="max-w-2xl mx-auto p-6 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold mb-6 text-center">📝 Task Manager</h1>
      <TaskForm onAdd={handleAdd} />
      <FilterControls
        status={filters.status}
        priority={filters.priority}
        search={filters.search}
        onStatusChange={(status) => setFilters({ ...filters, status })}
        onPriorityChange={(priority) => setFilters({ ...filters, priority })}
        onSearchChange={(search) => setFilters({ ...filters, search })}
      />

      {loading ? (
        <Loading />
      ) : (
        <div>
          {filteredTasks.map((task) => (
            <TaskItem
              key={task.id}
              {...task}
              onToggle={handleToggle}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default App;
