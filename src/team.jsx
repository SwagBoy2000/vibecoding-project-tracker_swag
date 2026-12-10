/**
 * M7 task-owner: how each teammate looks.
 * The human is gold, the AI teammates are rose gold/platinum, so you can tell at a
 * glance whether a task sits with you or with an AI.
 * Names must match the TEAM constant in App.jsx (PRD §8).
 */
import { COPY } from './copy.js';

const MEMBER_STYLES = {
  Massimo: { initials: 'M', className: 'bg-brand-primary text-surface-page', role: COPY.owner.roles.human },
  'Claude Code': { initials: 'CC', className: 'bg-brand-accent text-surface-page', role: COPY.owner.roles.aiEditor },
  Claude: { initials: 'C', className: 'bg-[#E5E4E2] text-surface-page', role: COPY.owner.roles.aiChat },
};

const FALLBACK = 'bg-surface-border text-text-primary';

export function memberStyle(name) {
  return (
    MEMBER_STYLES[name] ?? {
      initials: (name || '?')
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
      className: FALLBACK,
      role: '',
    }
  );
}

/** Round initials badge. `size` is 'sm' (cards) or 'md' (driving strip). */
export function Avatar({ name, size = 'sm' }) {
  const s = memberStyle(name);
  const dims = size === 'md' ? 'h-8 w-8 text-xs' : 'h-6 w-6 text-[10px]';
  return (
    <span
      title={name}
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-mono font-semibold ${dims} ${s.className}`}
    >
      {s.initials}
    </span>
  );
}
