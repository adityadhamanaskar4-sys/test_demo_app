import { useCallback, useEffect, useMemo, useState } from "react";

async function request(path, options) {
  const response = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || `Request failed (${response.status})`);
  }
  return response.json();
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [health, setHealth] = useState("checking");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const refreshTasks = useCallback(async () => {
    const items = await request("/api/tasks");
    setTasks(items);
  }, []);

  const refreshHealth = useCallback(async () => {
    try {
      await request("/healthz");
      setHealth("connected");
    } catch {
      setHealth("unavailable");
    }
  }, []);

  useEffect(() => {
    refreshTasks().catch((requestError) => setError(requestError.message));
    refreshHealth();
    const interval = window.setInterval(refreshHealth, 15000);
    return () => window.clearInterval(interval);
  }, [refreshHealth, refreshTasks]);

  const completedCount = useMemo(
    () => tasks.filter((task) => task.completed).length,
    [tasks],
  );

  async function handleSubmit(event) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle || busy) return;

    setBusy(true);
    setError("");
    try {
      const task = await request("/api/tasks", {
        method: "POST",
        body: JSON.stringify({ title: cleanTitle }),
      });
      setTasks((current) => [task, ...current]);
      setTitle("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function toggleTask(task) {
    setError("");
    try {
      const updated = await request(`/api/tasks/${task._id}`, {
        method: "PATCH",
        body: JSON.stringify({ completed: !task.completed }),
      });
      setTasks((current) =>
        current.map((item) => (item._id === updated._id ? updated : item)),
      );
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function deleteTask(taskId) {
    setError("");
    try {
      await request(`/api/tasks/${taskId}`, { method: "DELETE" });
      setTasks((current) => current.filter((task) => task._id !== taskId));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const healthCopy = {
    checking: "Checking API",
    connected: "API connected",
    unavailable: "API unavailable",
  }[health];

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Taskflow home">
          <span className="brand-mark">t</span>
          <span>taskflow</span>
        </a>
        <div className={`health-pill health-${health}`} role="status">
          <span className="health-dot" />
          {healthCopy}
        </div>
      </header>

      <section className="intro">
        <div className="eyebrow"><span /> A little more focus, every day</div>
        <h1>Make room for<br /><em>what matters.</em></h1>
        <p className="intro-copy">
          A calm place to collect your thoughts and turn them into progress.
        </p>
        <div className="environment-banner" role="status">
          <span className="banner-icon">✳</span>
          <span>
            <strong>Preview environment</strong>
            <small>{health === "connected" ? "Your API is healthy and ready." : healthCopy}</small>
          </span>
          <span className="banner-arrow">↗</span>
        </div>
      </section>

      <section className="tracker" aria-labelledby="tasks-heading">
        <div className="tracker-heading">
          <div>
            <p className="section-label">YOUR WORKSPACE</p>
            <h2 id="tasks-heading">Today’s tasks <span>{tasks.length}</span></h2>
          </div>
          <p className="completion">{completedCount} of {tasks.length} complete</p>
        </div>

        <form className="add-form" onSubmit={handleSubmit}>
          <span className="input-plus" aria-hidden="true">+</span>
          <input
            aria-label="New task title"
            placeholder="What needs your attention?"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={200}
          />
          <button type="submit" disabled={!title.trim() || busy}>
            Add task <span aria-hidden="true">↗</span>
          </button>
        </form>

        {error && <p className="error-message" role="alert">{error}</p>}

        <div className="task-list">
          {tasks.map((task, index) => (
            <article className={`task-row ${task.completed ? "task-done" : ""}`} key={task._id}>
              <button
                className="check-button"
                type="button"
                aria-label={task.completed ? `Mark ${task.title} incomplete` : `Complete ${task.title}`}
                aria-pressed={task.completed}
                onClick={() => toggleTask(task)}
              >
                {task.completed && <span>✓</span>}
              </button>
              <span className="task-number">{String(index + 1).padStart(2, "0")}</span>
              <span className="task-title">{task.title}</span>
              {task.prTag && <span className="task-tag">{task.prTag}</span>}
              <button
                className="delete-button"
                type="button"
                aria-label={`Delete ${task.title}`}
                onClick={() => deleteTask(task._id)}
              >
                ×
              </button>
            </article>
          ))}
          {tasks.length === 0 && (
            <div className="empty-state">
              <span className="empty-icon">✳</span>
              <p>Your list is clear.</p>
              <small>Add a task above to get started.</small>
            </div>
          )}
        </div>
        <footer className="tracker-footer">
          <span>Small steps add up.</span>
          <span>BUILT FOR YOUR NEXT BIG THING <b>↗</b></span>
        </footer>
      </section>

      <p className="page-note">A simple stack, made for making things happen.</p>
      <p className="page-note">This is for demonstration purposes only.</p>
    </main>
  );
}
