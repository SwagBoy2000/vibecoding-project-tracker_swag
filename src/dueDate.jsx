import { CalendarClock, Check, Clock, Flame } from 'lucide-react';
import { COPY } from './copy.js';

/**
 * M8 due-tint: no new field, everything is derived from `dueDate` + `status`.
 *
 *   done                  -> neutral (wins over everything, even if overdue)
 *   past due              -> overdue  (alarm)
 *   due today             -> warning  (less than 24 h left)
 *   tomorrow or later     -> safe     (calm)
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
  if (days === 0) return 'warning';
  return 'safe';
}

/**
 * Card + badge classes per state. `stripe` is the card's left border: a thick
 * 3px stripe only for urgent (due today) and overdue cards, so they stand out;
 * calm and done cards keep a plain 1px border that turns rose gold on hover.
 */
export const DUE_STYLES = {
  safe: {
    label: COPY.due.states.safe,
    icon: CalendarClock,
    stripe: 'border-l-surface-border hover:border-l-brand-accent focus-within:border-l-brand-accent',
    card: '',
    badge: 'border-due-safe/40 text-due-safe',
    dot: 'bg-due-safe',
  },
  warning: {
    label: COPY.due.states.warning,
    icon: Clock,
    stripe: 'border-l-[3px] border-l-due-warning',
    card: 'bg-[linear-gradient(rgba(249,115,22,0.07),rgba(249,115,22,0.07))] border-y-due-warning/60 border-r-due-warning/60',
    badge: 'border-due-warning bg-due-warning/10 text-due-warning',
    dot: 'bg-due-warning',
  },
  overdue: {
    label: COPY.due.states.overdue,
    icon: Flame,
    stripe: 'border-l-[3px] border-l-due-overdue',
    card: 'bg-[linear-gradient(rgba(239,68,68,0.12),rgba(239,68,68,0.12))] border-y-due-overdue border-r-due-overdue shadow-[0_0_14px_rgba(239,68,68,0.45)]',
    badge: 'border-due-overdue bg-due-overdue/15 text-due-overdue font-semibold',
    dot: 'bg-due-overdue',
  },
  neutral: {
    label: COPY.due.states.neutral,
    icon: Check,
    stripe: 'border-l-due-neutral hover:border-l-brand-accent focus-within:border-l-brand-accent',
    card: 'border-y-due-neutral border-r-due-neutral',
    badge: 'border-due-neutral text-text-muted',
    dot: 'bg-due-neutral',
  },
  none: { label: '', icon: null, stripe: 'border-l-surface-border hover:border-l-brand-accent focus-within:border-l-brand-accent', card: '', badge: '', dot: '' },
};

// e.g. "Chillin' · in 5 days", "Chillin' · tomorrow", "Clock's tickin' · today", "You late, fam · 2 days", "Handled"
function badgeText(state, task, today) {
  const label = DUE_STYLES[state].label;
  if (state === 'neutral') return label;
  const days = daysUntil(task.dueDate, today);
  if (state === 'overdue') return `${label} · ${COPY.due.daysLate(-days)}`;
  if (days === 0) return `${label} · ${COPY.due.today}`;
  if (days === 1) return `${label} · ${COPY.due.tomorrow}`;
  return `${label} · ${COPY.due.inDays(days)}`;
}

/** Small mono badge with icon, e.g. "Clock's tickin' · today" / "You late, fam · 3 days". */
export function DueBadge({ task, today }) {
  const state = dueState(task, today);
  if (state === 'none') return null;
  const style = DUE_STYLES[state];
  const Icon = style.icon;
  return (
    <span
      title={task.dueDate ? COPY.due.dueOn(task.dueDate) : undefined}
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
    <div aria-label={COPY.due.legend} className="flex items-center gap-3 font-mono text-[11px] text-text-muted">
      {['safe', 'warning', 'overdue', 'neutral'].map((state) => (
        <span key={state} className="flex items-center gap-1">
          <span className={`h-2 w-2 rounded-full ${DUE_STYLES[state].dot}`} aria-hidden="true" />
          {DUE_STYLES[state].label}
        </span>
      ))}
    </div>
  );
}
