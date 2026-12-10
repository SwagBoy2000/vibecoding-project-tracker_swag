import { Bug, Sparkles } from 'lucide-react';
import { COPY } from './copy.js';

/**
 * M6 tag-style: one source of truth for how each task type looks.
 * Colors come from DESIGN.md §2 (type-feature = 24k gold, type-bug = blood red).
 * Class names are written out in full so Tailwind can find them.
 */
export const TYPE_STYLES = {
  feature: {
    label: COPY.types.feature.label,
    tooltip: COPY.types.feature.tooltip,
    icon: Sparkles,
    stripe: 'border-l-type-feature',
    text: 'text-type-feature',
    chip: 'border-type-feature bg-type-feature text-surface-page',
  },
  bug: {
    label: COPY.types.bug.label,
    tooltip: COPY.types.bug.tooltip,
    icon: Bug,
    stripe: 'border-l-type-bug',
    text: 'text-type-bug',
    chip: 'border-type-bug bg-type-bug text-text-primary',
  },
};

/** Small colored badge: icon + label. Used on cards and in the modal. */
export function TypeChip({ type }) {
  const style = TYPE_STYLES[type] ?? TYPE_STYLES.feature;
  const Icon = style.icon;
  return (
    <span
      title={style.tooltip}
      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded border px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-wide ${style.chip}`}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {style.label}
    </span>
  );
}
