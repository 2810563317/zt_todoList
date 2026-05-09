import { useState, useRef, useMemo } from 'react';
import { useTodos } from './hooks/useTodos';
import { decomposeTask } from './services/deepseek';
import type { Filter } from './types';
import './App.css';

const WEEK_DAYS = ['日','一','二','三','四','五','六'];
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'active', label: '待做' },
  { key: 'done', label: '完成' },
];

function formatDate() {
  const d = new Date();
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 · 星期${WEEK_DAYS[d.getDay()]}`;
}

export default function App() {
  const { todos, add, addBatch, toggle, remove, clearDone } = useTodos();
  const [filter, setFilter] = useState<Filter>('all');
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(
    () => todos.filter(t => filter === 'all' ? true : filter === 'active' ? !t.done : t.done),
    [todos, filter],
  );

  const activeCount = todos.filter(t => !t.done).length;
  const doneCount = todos.length - activeCount;

  const handleAdd = () => {
    if (!inputValue.trim()) return;
    add(inputValue);
    setInputValue('');
    inputRef.current?.focus();
  };

  const handleDecompose = async () => {
    const task = inputValue.trim();
    if (!task) return;
    setLoading(true);
    setToast('');
    try {
      const subtasks = await decomposeTask(task);
      addBatch(subtasks);
      setInputValue('');
      setToast(`已拆分为 ${subtasks.length} 个子任务`);
      inputRef.current?.focus();
    } catch (e) {
      setToast(e instanceof Error ? e.message : 'AI 拆解失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleAdd();
  };

  return (
    <>
      <div className="corner-deco tl">🌸</div>
      <div className="corner-deco br">🌿</div>

      <div className="app">
        <div className="washi" />
        <h1 className="title">My Bujo</h1>
        <div className="date-line">{formatDate()}</div>

        <div className="input-bar">
          <div className="input-row">
            <span className="pen-icon">✎</span>
            <input
              ref={inputRef}
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              type="text"
              placeholder="写点什么吧..."
              autoFocus
            />
          </div>
          <div className="input-actions">
            <button className="btn-add" onClick={handleAdd}>记下</button>
            <button
              className={`btn-decompose ${loading ? 'is-loading' : ''}`}
              onClick={handleDecompose}
              disabled={loading}
            >
              {loading ? '思考中...' : '✨ 拆解'}
            </button>
          </div>
        </div>

        {toast && <div className="toast">{toast}</div>}

        <div className="sticker-row">☕ 📖 🌈 ✨ 🧸</div>

        <div className="filters">
          {FILTERS.map(f => (
            <button
              key={f.key}
              className={filter === f.key ? 'active' : ''}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="stats">
          <span>{activeCount} 件待做 · {doneCount} 件完成</span>
          {doneCount > 0 && (
            <button className="clear-btn" onClick={clearDone}>清掉完成的 ✄</button>
          )}
        </div>

        <div className="divider">· · · ✿ · · ·</div>

        <ul className="todo-list">
          {filtered.length === 0 ? (
            <div className="empty">这里还是空空的～</div>
          ) : (
            filtered.map(t => (
              <li key={t.id} className={`todo-item ${t.done ? 'done' : ''}`}>
                <div className="checkbox" onClick={() => toggle(t.id)} />
                <span className="todo-text">{t.text}</span>
                <button className="delete-btn" onClick={() => remove(t.id)}>×</button>
              </li>
            ))
          )}
        </ul>
      </div>
    </>
  );
}
