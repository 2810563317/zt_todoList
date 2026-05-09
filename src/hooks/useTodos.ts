import { useState, useCallback } from 'react';
import type { Todo } from '../types';

const STORAGE_KEY = 'bujo_todos';

function load(): Todo[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>(load);

  const save = (list: Todo[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    setTodos(list);
  };

  const add = useCallback((text: string) => {
    if (!text.trim()) return;
    save([...todos, { id: Date.now(), text: text.trim(), done: false }]);
  }, [todos]);

  const toggle = useCallback((id: number) => {
    save(todos.map(t => t.id === id ? { ...t, done: !t.done } : t));
  }, [todos]);

  const remove = useCallback((id: number) => {
    save(todos.filter(t => t.id !== id));
  }, [todos]);

  const addBatch = useCallback((texts: string[]) => {
    const base = Date.now();
    const newTodos = texts
      .filter(t => t.trim())
      .map((text, i) => ({ id: base + i + 1, text: text.trim(), done: false }));
    if (newTodos.length === 0) return;
    save([...todos, ...newTodos]);
  }, [todos]);

  const clearDone = useCallback(() => {
    save(todos.filter(t => !t.done));
  }, [todos]);

  return { todos, add, addBatch, toggle, remove, clearDone };
}
