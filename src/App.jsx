import { useState, useEffect, useCallback } from 'react';
import { Crown, Disc3, Headphones, Mic, Plus } from 'lucide-react';
import TaskModal from './TaskModal.jsx';
import { TYPE_STYLES, TypeChip } from './taskTypes.jsx';

/**
 * Vibecoding Project Tracker — starter scaffold.
 *
 * This file is intentionally almost empty. The boilerplate (Vite, React,
 * Tailwind) is configured for you, plus a few shared constants and a
 * localStorage helper. Everything visible on screen, you build.
 *
 * Where to start (build sequence in Phase 3):
 *   - M4  data-model    : render the four columns and the task cards below.
 *   - M5  crud-modal    : add the "+" button modal and the edit-on-click modal.
 *   - M6  tag-style     : feature vs. bug color coding (uses DESIGN.md §2 colors).
 *   - M7  task-owner    : assignee badge (you or an AI teammate) + "Hand off to..." dropdown.
 *   - M8  due-tint      : color cards by due date (uses DESIGN.md §2 due-state colors).
 *   - M9  task-context  : a curated Context briefing field on the modal.
 *   - M10 copy-context  : a "Copy Context" button that serializes the task + context.
 *   - M11 project-deliverables : the Anchor Board above the Kanban.
 *   - M12 secret-sauce  : the one open-ended thing that makes your tracker yours.
 *
 * Search the file for `TODO M<n>` to find the right hook for each milestone.
 */

/**
 * @typedef {Object} Task
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {'feature'|'bug'} type
 * @property {'todo'|'in-progress'|'review'|'done'} status
 * @property {string} assignee
 * @property {string|null} dueDate     ISO 'YYYY-MM-DD'
 * @property {string} createdDate      ISO 'YYYY-MM-DD'
 */

// The four columns of the board, in render order.
// Use these IDs everywhere — do not invent new ones.
export const STAGES = [
  { id: 'todo',        label: 'To Do',       icon: Disc3 },
  { id: 'in-progress', label: 'In Progress', icon: Mic },
  { id: 'review',      label: 'Review',      icon: Headphones },
  { id: 'done',        label: 'Done',        icon: Crown },
];

// Replace these placeholders with your name and your AI teammates from PRD §8 before M4.
// They become the only valid values for `Task.assignee`.
export const TEAM = ['Massimo', 'Claude Code', 'Claude'];

/**
 * A tiny localStorage hook — survives reloads, no library needed.
 *
 * Usage:
 *   const [tasks, setTasks] = useLocalStorage('vibetracker.tasks', []);
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw != null ? JSON.parse(raw) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* quota or private-mode error — silently ignore for hackathon */
    }
  }, [key, value]);

  return [value, setValue];
}

/** ISO date 'YYYY-MM-DD', offset by a number of days from today. */
function isoDate(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Seed tasks shown on first load. Due dates are relative to today so the
// due-date tint (M8) always has something to show.
/** @type {Task[]} */
const SEED_TASKS = [
  {
    id: 'seed-1',
    title: 'Build the Kanban board',
    description: 'Four columns from STAGES, cards show title and assignee.',
    type: 'feature',
    status: 'done',
    assignee: 'Claude Code',
    dueDate: isoDate(-1),
    createdDate: isoDate(-2),
  },
  {
    id: 'seed-2',
    title: 'Add / edit task modal',
    description: '"+" opens an empty modal, clicking a card opens it pre-filled.',
    type: 'feature',
    status: 'in-progress',
    assignee: 'Claude Code',
    dueDate: isoDate(1),
    createdDate: isoDate(-1),
  },
  {
    id: 'seed-3',
    title: 'Blackletter headers look blurry',
    description: 'Column headers render soft on Windows; check font smoothing.',
    type: 'bug',
    status: 'review',
    assignee: 'Massimo',
    dueDate: isoDate(3),
    createdDate: isoDate(-1),
  },
  {
    id: 'seed-4',
    title: 'Draft the Copy Context template',
    description: 'Markdown briefing: Background / Constraints / Tried so far / Pick up.',
    type: 'feature',
    status: 'todo',
    assignee: 'Claude',
    dueDate: isoDate(5),
    createdDate: isoDate(0),
  },
];

function TaskCard({ task, onOpen }) {
  const typeStyle = TYPE_STYLES[task.type] ?? TYPE_STYLES.feature;
  return (
    <button
      type="button"
      onClick={() => onOpen(task)}
      className={`w-full rounded-md border border-l-[3px] border-surface-border ${typeStyle.stripe} bg-surface-card p-3 text-left transition-colors hover:border-y-brand-accent hover:border-r-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-medium leading-snug text-text-primary">{task.title}</h3>
        <TypeChip type={task.type} />
      </div>
      <div className="mt-2 text-xs text-text-muted">{task.assignee}</div>
    </button>
  );
}

function Column({ stage, tasks, onOpen }) {
  const Icon = stage.icon;
  return (
    <section className="flex min-h-[24rem] flex-col rounded-lg bg-surface-card/40 p-3">
      <header className="mb-3 flex items-center gap-2 border-b border-brand-primary/40 pb-2">
        <Icon className="h-4 w-4 text-brand-primary" aria-hidden="true" />
        <h2 className="font-gothic text-[22px] leading-none text-text-primary">{stage.label}</h2>
        <span className="ml-auto font-mono text-xs text-text-muted">{tasks.length}</span>
      </header>

      {tasks.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-md border border-dashed border-surface-border p-6 text-center text-xs text-text-muted">
          <Disc3 className="h-6 w-6 opacity-40" aria-hidden="true" />
          Quiet on the block. Drop something in.
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onOpen={onOpen} />
          ))}
        </div>
      )}
    </section>
  );
}

export default function App() {
  const [tasks, setTasks] = useLocalStorage('swagtrack.tasks', SEED_TASKS);

  // M5 crud-modal: null = closed, 'new' = add mode, a Task = edit mode.
  const [editing, setEditing] = useState(null);
  const closeModal = useCallback(() => setEditing(null), []);

  function saveTask(task) {
    if (task.id) {
      setTasks((all) => all.map((t) => (t.id === task.id ? task : t)));
    } else {
      const id = globalThis.crypto?.randomUUID?.() ?? String(Date.now());
      setTasks((all) => [...all, { ...task, id, createdDate: isoDate(0) }]);
    }
    closeModal();
  }

  function deleteTask(id) {
    setTasks((all) => all.filter((t) => t.id !== id));
    closeModal();
  }

  // TODO M11 project-deliverables:
  //   const [anchors, setAnchors] = useLocalStorage('swagtrack.anchors', [...]);

  return (
    <div className="min-h-screen px-8 py-6">
      <header className="mb-6 flex items-end justify-between border-b border-brand-primary pb-4">
        <div className="flex items-baseline gap-3">
          <Crown className="h-6 w-6 self-center text-brand-primary" aria-hidden="true" />
          <h1 className="font-gothic text-[32px] leading-none text-brand-primary">SwagTrack</h1>
          <p className="text-xs text-text-muted">The most swag tracker from the hood.</p>
        </div>
        <button
          type="button"
          onClick={() => setEditing('new')}
          className="flex items-center gap-1.5 rounded-md bg-brand-primary px-4 py-2 text-sm font-semibold text-surface-page hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2 focus:ring-offset-surface-page"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Drop a task
        </button>
      </header>

      {/* TODO M11 project-deliverables: render the Anchor Board (Presentation / Demo / Report / Documentation) above the board. */}

      <main className="grid grid-cols-4 gap-4">
        {STAGES.map((stage) => (
          <Column
            key={stage.id}
            stage={stage}
            tasks={tasks.filter((t) => t.status === stage.id)}
            onOpen={setEditing}
          />
        ))}
      </main>

      {editing && (
        <TaskModal
          task={editing === 'new' ? null : editing}
          stages={STAGES}
          team={TEAM}
          onSave={saveTask}
          onDelete={deleteTask}
          onClose={closeModal}
        />
      )}
    </div>
  );
}
