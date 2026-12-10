import { CalendarClock, Check, Clock, Flame } from 'lucide-react';

/**
 * M8 due-tint: no new field, everything is derived from `dueDate` + `status`.
 *
 *   done                  -> neutral (wins over everything, even if overdue)
 *   past due              -> overdue  (alarm)
 *   due today / tomorrow  -> warning  (less than ~24 h of working time left)
 *   2+ days out           -> safe     (calm)
 *   no due date           -> none     (no tint)
 */

/** Whole days from `today` to an ISO 'YYYY-MM-DD' date (negative = past). */
export function daysUntil(isoDate, today = new Date()) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const due = new Date(y, m - 1, d);
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((due - start) / 86_400_000);
}

export function dueState(task, today) {
  if (task.status === 'done') return 'neutral';
  if (!task.dueDate) return 'none';
  const days = daysUntil(task.dueDate, today);
  if (days < 0) return 'overdue';
  if (days <= 1) return 'warning';
  return 'safe';
}

/**
 * Card + badge classes per state. `card` only touches the top/right/bottom
 * borders so the left feature/bug stripe (M6) always stays visible.
 */
export const DUE_STYLES = {
  safe: {
    label: '2+ days out',
    icon: CalendarClock,
    card: '',
    badge: 'border-due-safe/40 text-due-safe',
    dot: 'bg-due-safe',
  },
  warning: {
    label: 'Due today / tomorrow',
    icon: Clock,
    card: 'bg-[linear-gradient(rgba(249,115,22,0.07),rgba(249,115,22,0.07))] border-y-due-warning/60 border-r-due-warning/60',
    badge: 'border-due-warning bg-due-warning/10 text-due-warning',
    dot: 'bg-due-warning',
  },
  overdue: {
    label: 'Past due',
    icon: Flame,
    card: 'bg-[linear-gradient(rgba(239,68,68,0.12),rgba(239,68,68,0.12))] border-y-due-overdue border-r-due-overdue shadow-[0_0_14px_rgba(239,68,68,0.45)]',
    badge: 'border-due-overdue bg-due-overdue/15 text-due-overdue font-semibold',
    dot: 'bg-due-overdue',
  },
  neutral: {
    label: 'Done',
    icon: Check,
    card: 'border-y-due-neutral border-r-due-neutral',
    badge: 'border-due-neutral text-text-muted',
    dot: 'bg-due-neutral',
  },
  none: { label: '', icon: null, card: '', badge: '', dot: '' },
};

function badgeText(state, task, today) {
  if (state === 'neutral') return 'Done';
  const days = daysUntil(task.dueDate, today);
  if (state === 'overdue') return days === -1 ? '1 day overdue' : `${-days} days overdue`;
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  return `Due in ${days} days`;
}

/** Small mono badge with icon, e.g. "Due tomorrow" / "3 days overdue". */
export function DueBadge({ task, today }) {
  const state = dueState(task, today);
  if (state === 'none') return null;
  const style = DUE_STYLES[state];
  const Icon = style.icon;
  return (
    <span
      title={task.dueDate ? `Due ${task.dueDate}` : undefined}
      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[11px] ${style.badge}`}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {badgeText(state, task, today)}
    </span>
  );
}

/** Header legend so the four colors explain themselves. */
export function DueLegend() {
  return (
    <div aria-label="Due-date legend" className="flex items-center gap-3 font-mono text-[11px] text-text-muted">
      {['safe', 'warning', 'overdue', 'neutral'].map((state) => (
        <span key={state} className="flex items-center gap-1">
          <span className={`h-2 w-2 rounded-full ${DUE_STYLES[state].dot}`} aria-hidden="true" />
          {DUE_STYLES[state].label}
        </span>
      ))}
    </div>
  );
}
