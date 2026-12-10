import { useState, useEffect, useCallback } from 'react';
import { Crown, Disc3, Headphones, Mic, Plus } from 'lucide-react';
import TaskModal from './TaskModal.jsx';
import { TypeChip } from './taskTypes.jsx';
import { Avatar, memberStyle } from './team.jsx';
import { DUE_STYLES, DueBadge, DueLegend, dueState } from './dueDate.jsx';
import CopyContextButton from './CopyContextButton.jsx';
import AnchorBoard, { DEFAULT_ANCHORS } from './AnchorBoard.jsx';
import { COPY } from './copy.js';
import SoundSystem from './SoundSystem.jsx';

/**
 * The Block: every task got a corner. (Vibecoding Project Tracker, built on the hackathon starter.)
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
// Labels come from src/copy.js (PRD §7 locks them to To Do / In Progress / Review / Done).
export const STAGES = [
  { id: 'todo',        label: COPY.columns.todo.label,          icon: Disc3 },
  { id: 'in-progress', label: COPY.columns['in-progress'].label, icon: Mic },
  { id: 'review',      label: COPY.columns.review.label,        icon: Headphones },
  { id: 'done',        label: COPY.columns.done.label,          icon: Crown },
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
    context: `## Context

**Background**
The Block needs a single modal for creating and editing tasks (M5 crud-modal).

**Constraints**
- React + Tailwind only, tokens from tailwind.config.js (DESIGN.md).
- Status is a dropdown inside the modal: no drag-and-drop.
- Persist to localStorage via the useLocalStorage hook.

**Tried so far**
Asked Claude Code for a TaskModal component; the first version used window.confirm for delete, which broke the dark look.

**Pick up**
Replace the browser confirm with an inline "Scrap this task for good? No takebacks." step.
`,
    contextTool: 'Claude',
    contextUpdatedAt: new Date(Date.now() - 2 * 3600_000).toISOString(),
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
    dueDate: isoDate(-2), // overdue on purpose, so all four due tints show on first load
    createdDate: isoDate(0),
  },
];

function TaskCard({ task, today, onOpen, onHandoff, onCopied }) {
  const due = dueState(task, today); // M8 due-tint
  return (
    <article
      className={`rounded-md border border-l-[3px] border-surface-border ${DUE_STYLES[due].stripe} bg-surface-card ${DUE_STYLES[due].card} transition-colors hover:border-y-brand-accent hover:border-r-brand-accent focus-within:border-y-brand-accent focus-within:border-r-brand-accent`}
    >
      <button
        type="button"
        onClick={() => onOpen(task)}
        className="block w-full px-3 pt-3 text-left focus:outline-none"
      >
        <div className="flex items-start justify-between gap-2">
          <h3
            className={`text-sm font-medium leading-snug ${due === 'neutral' ? 'text-text-muted' : 'text-text-primary'}`}
          >
            {task.title}
          </h3>
          <TypeChip type={task.type} />
        </div>
      </button>

      {/* M8 due badge + M10 Copy Context */}
      <div className="flex min-h-[22px] items-center justify-between gap-2 px-3 pt-2">
        <DueBadge task={task} today={today} />
        <CopyContextButton task={task} stages={STAGES} onCopied={onCopied} />
      </div>

      {/* M7 task-owner: who's on it + one-dropdown handoff */}
      <div className="flex items-center justify-between gap-2 px-3 pb-3 pt-2">
        <div className="flex min-w-0 items-center gap-2">
          <Avatar name={task.assignee} />
          <span className="truncate text-xs text-text-primary">{task.assignee}</span>
        </div>
        <select
          aria-label={COPY.owner.handoffAria(task.title)}
          value=""
          onChange={(e) => e.target.value && onHandoff(task, e.target.value)}
          className="max-w-[7.5rem] cursor-pointer rounded border border-surface-border bg-surface-page px-1.5 py-0.5 text-[11px] text-text-muted hover:border-brand-accent hover:text-brand-accent focus:border-brand-accent focus:outline-none"
        >
          <option value="" disabled>{COPY.owner.handoffPlaceholder}</option>
          {TEAM.filter((name) => name !== task.assignee).map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </div>
    </article>
  );
}

/** M7 optional: what each teammate is currently driving (open tasks only). */
function DrivingStrip({ tasks }) {
  return (
    <section aria-label={COPY.owner.stripTitle} className="flex flex-wrap items-center gap-3">
      <span className="font-gothic text-lg leading-none text-text-muted">{COPY.owner.stripTitle}</span>
      {TEAM.map((name) => {
        const open = tasks.filter((t) => t.assignee === name && t.status !== 'done').length;
        return (
          <div
            key={name}
            className="flex items-center gap-2 rounded-full border border-surface-border bg-surface-card py-1 pl-1 pr-3"
          >
            <Avatar name={name} size="md" />
            <div className="leading-tight">
              <div className="text-xs text-text-primary">{name}</div>
              <div className="font-mono text-[10px] text-text-muted">
                {memberStyle(name).role} · {COPY.owner.openCount(open)}
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}

/** Bottom-center toast; fades in over 200 ms (DESIGN.md §7), gone after 2.5 s. */
function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div
      key={toast.id}
      role="status"
      aria-live="polite"
      className="animate-toast-in fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-md border border-brand-primary bg-surface-card px-4 py-2 text-sm text-text-primary shadow-2xl"
    >
      {toast.name && <Avatar name={toast.name} />}
      <span>{toast.text}</span>
      {toast.emoji && <span aria-hidden="true">{toast.emoji}</span>}
    </div>
  );
}

function Column({ stage, tasks, today, onOpen, onHandoff, onCopied }) {
  const Icon = stage.icon;
  const empty = COPY.columns[stage.id].empty;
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
          <p>
            {empty.text}
            {empty.emphasis && <> <em>{empty.emphasis}</em></>}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} today={today} onOpen={onOpen} onHandoff={onHandoff} onCopied={onCopied} />
          ))}
        </div>
      )}
    </section>
  );
}

export default function App() {
  const [tasks, setTasks] = useLocalStorage('swagtrack.tasks', SEED_TASKS);

  // Keep the browser tab title in step with src/copy.js (index.html has the same text for first paint).
  useEffect(() => {
    document.title = COPY.app.tabTitle;
  }, []);

  // M5 crud-modal: null = closed, 'new' = add mode, a Task = edit mode.
  const [editing, setEditing] = useState(null);
  const closeModal = useCallback(() => setEditing(null), []);

  // M8 due-tint: re-check "today" every minute so tints update on their own,
  // even if the tracker stays open past midnight.
  const [today, setToday] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setToday(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  // M7 task-owner: toast acknowledges every reassignment.
  const [toast, setToast] = useState(null);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  // M10 copy-context: confirm (or explain) every copy.
  function announceCopy(ok) {
    setToast({ id: Date.now(), ...(ok ? COPY.copyContext.success : COPY.copyContext.failure) });
  }

  function announceHandoff(name) {
    setToast({ id: Date.now(), name, text: COPY.owner.handoffToast(memberStyle(name).initials) });
  }

  function handoff(task, name) {
    setTasks((all) => all.map((t) => (t.id === task.id ? { ...t, assignee: name } : t)));
    announceHandoff(name);
  }

  function saveTask(task) {
    if (task.id) {
      const before = tasks.find((t) => t.id === task.id);
      setTasks((all) => all.map((t) => (t.id === task.id ? task : t)));
      if (before && before.assignee !== task.assignee) announceHandoff(task.assignee);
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

  // M11 project-deliverables: four pinned deliverable links, saved as you type.
  const [anchors, setAnchors] = useLocalStorage('swagtrack.anchors', DEFAULT_ANCHORS);

  function updateAnchor(id, value) {
    const url = value.trim() || null;
    setAnchors((all) => all.map((a) => (a.id === id ? { ...a, url } : a)));
  }

  return (
    <div className="min-h-screen px-8 py-6">
      <header className="mb-6 flex items-end justify-between border-b border-brand-primary pb-4">
        <div className="flex items-baseline gap-3">
          <Crown className="h-6 w-6 self-center text-brand-primary" aria-hidden="true" />
          <h1 className="font-gothic text-[32px] leading-none text-brand-primary">{COPY.app.name}</h1>
          <p className="text-xs text-text-muted">{COPY.app.tagline}</p>
        </div>
        <div className="flex min-w-0 flex-1 items-center justify-end gap-3 pl-8">
          {/* M12 secret-sauce: Spotify player */}
          <SoundSystem />
          <button
            type="button"
            onClick={() => setEditing('new')}
            className="flex items-center gap-1.5 rounded-md bg-brand-primary px-4 py-2 text-sm font-semibold text-surface-page hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2 focus:ring-offset-surface-page"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {COPY.modal.newButton}
          </button>
        </div>
      </header>

      <AnchorBoard anchors={anchors} onChange={updateAnchor} />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <DrivingStrip tasks={tasks} />
        <DueLegend />
      </div>

      <main className="grid grid-cols-4 gap-4">
        {STAGES.map((stage) => (
          <Column
            key={stage.id}
            stage={stage}
            tasks={tasks.filter((t) => t.status === stage.id)}
            today={today}
            onOpen={setEditing}
            onHandoff={handoff}
            onCopied={announceCopy}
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
          onCopied={announceCopy}
        />
      )}

      <Toast toast={toast} />
    </div>
  );
}
