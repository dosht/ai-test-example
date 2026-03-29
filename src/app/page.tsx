"use client";

import { useState, useEffect } from "react";

interface Todo {
  id: number;
  text: string;
  completed: boolean;
  hidden?: boolean; // BUG 1: used instead of actually deleting
}

type Filter = "all" | "active" | "completed";

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("todos");
    if (saved) setTodos(JSON.parse(saved));
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  const addTodo = () => {
    if (!input.trim()) return;
    setTodos([...todos, { id: Date.now(), text: input.trim(), completed: false }]);
    setInput("");
  };

  const toggleTodo = (id: number) => {
    setTodos(todos.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };

  // BUG 1: Delete only hides the todo, doesn't remove it from state.
  // It reappears on page refresh because localStorage still has it.
  const deleteTodo = (id: number) => {
    setTodos(todos.map((t) => (t.id === id ? { ...t, hidden: true } : t)));
  };

  // BUG 3: "active" filter shows ALL todos instead of only incomplete ones
  const filteredTodos = todos
    .filter((t) => !t.hidden)
    .filter((t) => {
      if (filter === "all") return true;
      if (filter === "active") return true; // BUG: should be `!t.completed`
      if (filter === "completed") return t.completed;
      return true;
    });

  // BUG 2: completed count is hardcoded to 0
  const completedCount = 0; // BUG: should be `todos.filter(t => t.completed && !t.hidden).length`
  const activeCount = todos.filter((t) => !t.completed && !t.hidden).length;

  return (
    <main>
      <h1 data-testid="app-title">Todo App</h1>

      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        <input
          data-testid="todo-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTodo()}
          placeholder="What needs to be done?"
          style={{ flex: 1, padding: 8, fontSize: 16 }}
        />
        <button data-testid="add-button" onClick={addTodo} style={{ padding: "8px 16px" }}>
          Add
        </button>
      </div>

      <ul data-testid="todo-list" style={{ listStyle: "none", padding: 0 }}>
        {filteredTodos.map((todo) => (
          <li
            key={todo.id}
            data-testid={`todo-item-${todo.id}`}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "8px 0",
              borderBottom: "1px solid #eee",
            }}
          >
            <input
              type="checkbox"
              data-testid={`todo-checkbox-${todo.id}`}
              checked={todo.completed}
              onChange={() => toggleTodo(todo.id)}
            />
            <span
              data-testid={`todo-text-${todo.id}`}
              style={{
                flex: 1,
                textDecoration: todo.completed ? "line-through" : "none",
                color: todo.completed ? "#999" : "#000",
              }}
            >
              {todo.text}
            </span>
            <button
              data-testid={`todo-delete-${todo.id}`}
              onClick={() => deleteTodo(todo.id)}
              style={{ color: "red", border: "none", cursor: "pointer", background: "none" }}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>

      <div data-testid="footer" style={{ marginTop: 16, display: "flex", gap: 16, alignItems: "center" }}>
        <div style={{ display: "flex", gap: 8 }}>
          {(["all", "active", "completed"] as Filter[]).map((f) => (
            <button
              key={f}
              data-testid={`filter-${f}`}
              onClick={() => setFilter(f)}
              style={{
                padding: "4px 12px",
                border: filter === f ? "2px solid #333" : "1px solid #ccc",
                borderRadius: 4,
                background: filter === f ? "#f0f0f0" : "white",
                cursor: "pointer",
              }}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <span data-testid="status-text" style={{ color: "#666", fontSize: 14 }}>
          {activeCount} active, {completedCount} completed
        </span>
      </div>
    </main>
  );
}
