import { useEffect, useState } from "react";
import {
  getTasks,
  createTask,
  completeTask,
  deleteTask,
} from "./services/taskService";
import "./App.css";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getTasks()
      .then(setTasks)
      .catch(() => setError("No se pudo conectar con el servidor"));
  }, []);

  async function handleCreate(event) {
    event.preventDefault();

    if (!title.trim()) return;

    try {
      const task = await createTask(title);
      setTasks((previous) => [...previous, task]);
      setTitle("");
      setError("");
    } catch {
      setError("No se pudo crear la tarea");
    }
  }

  async function handleComplete(id) {
    try {
      const updated = await completeTask(id);

      setTasks((previous) =>
        previous.map((task) => (task.id === id ? updated : task))
      );

      setError("");
    } catch {
      setError("No se pudo completar la tarea");
    }
  }

  async function handleDelete(id) {
    try {
      await deleteTask(id);
      setTasks((previous) =>
        previous.filter((task) => task.id !== id)
      );

      setError("");
    } catch {
      setError("No se pudo eliminar la tarea");
    }
  }

  return (
    <main className="container">
      <h1>Gestor de tareas</h1>
      <p className="subtitle">Taller DevOps e Integración Continua</p>

      <form onSubmit={handleCreate}>
        <input
          type="text"
          placeholder="Nueva tarea"
          aria-label="Nueva tarea"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <button type="submit">Agregar</button>
      </form>

      {error && <p role="alert" className="error">{error}</p>}

      {tasks.length === 0 && <p>No hay tareas registradas.</p>}

      <ul className="task-list">
        {tasks.map((task) => (
          <li key={task.id}>
            <span className={task.completed ? "completed" : ""}>
              {task.title}
            </span>

            <div className="actions">
              <button
                type="button"
                disabled={task.completed}
                onClick={() => handleComplete(task.id)}
              >
                Completar
              </button>

              <button
                type="button"
                className="delete"
                onClick={() => handleDelete(task.id)}
              >
                Eliminar
              </button>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default App;