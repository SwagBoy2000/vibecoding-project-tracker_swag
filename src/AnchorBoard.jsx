import { ExternalLink, Gem, NotebookPen, Radio, Speaker } from 'lucide-react';
import { COPY } from './copy.js';

/**
 * M11 project-deliverables: four pinned slots for the final-project
 * deliverables, always above the Kanban (PRD §3, §5 Anchor model).
 */

/** @type {{id: 'presentation'|'demo'|'report'|'documentation', label: string, url: string|null}[]} */
// `label` is part of the stored data model; what's shown on screen comes from COPY.
export const DEFAULT_ANCHORS = ['presentation', 'demo', 'report', 'documentation'].map((id) => ({
  id,
  label: COPY.anchors.labels[id],
  url: null,
}));

// Hip-hop iconography per slot (DESIGN.md §4).
const ICONS = {
  presentation: Speaker,
  demo: Radio,
  report: NotebookPen,
  documentation: Gem,
};

function isLink(url) {
  return /^https?:\/\/\S+$/i.test(url ?? '');
}

function AnchorCard({ anchor, onChange }) {
  const Icon = ICONS[anchor.id];
  const filled = Boolean(anchor.url);
  const inputId = `anchor-${anchor.id}`;
  const label = COPY.anchors.labels[anchor.id] ?? anchor.label;
  const status = filled ? COPY.anchors.filled : COPY.anchors.empty;

  return (
    <div
      className={`rounded-md border bg-surface-card p-3 transition-colors ${
        filled ? 'border-brand-primary/70' : 'border-surface-border'
      }`}
    >
      <div className="mb-2 flex items-center gap-2">
        <Icon className="h-4 w-4 text-brand-primary" aria-hidden="true" />
        <label htmlFor={inputId} className="text-sm font-medium text-text-primary">
          {label}
        </label>
        {/* Status: hollow dot = empty, solid gold dot = link dropped, plus readable text */}
        <span className="ml-auto flex items-center gap-1.5 font-mono text-[10px] text-text-muted">
          <span>{status.text}</span>
          {status.emoji && <span aria-hidden="true">{status.emoji}</span>}
          <span
            aria-hidden="true"
            className={`h-2.5 w-2.5 rounded-full border ${
              filled ? 'border-brand-primary bg-brand-primary' : 'border-text-muted bg-transparent'
            }`}
          />
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <input
          id={inputId}
          type="url"
          inputMode="url"
          placeholder={COPY.anchors.placeholder}
          value={anchor.url ?? ''}
          onChange={(e) => onChange(anchor.id, e.target.value)}
          className="min-w-0 flex-1 rounded border border-surface-border bg-surface-page px-2 py-1 font-mono text-[11px] text-text-primary placeholder:text-text-muted focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary"
        />
        {isLink(anchor.url) && (
          <a
            href={anchor.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={COPY.anchors.open(label)}
            title={COPY.anchors.openTitle}
            className="rounded p-1 text-brand-accent hover:bg-brand-accent/10 focus:outline-none focus:ring-1 focus:ring-brand-accent"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
      </div>
    </div>
  );
}

export default function AnchorBoard({ anchors, onChange }) {
  const done = anchors.filter((a) => a.url).length;
  return (
    <section aria-labelledby="anchor-board-title" className="mb-6 border-b border-brand-primary pb-6">
      <div className="mb-3 flex items-baseline gap-3">
        <h2 id="anchor-board-title" className="font-gothic text-[22px] leading-none text-brand-primary">
          {COPY.anchors.title}
        </h2>
        <span className="font-mono text-xs text-text-muted">
          {COPY.anchors.progress(done, anchors.length)}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-4">
        {anchors.map((anchor) => (
          <AnchorCard key={anchor.id} anchor={anchor} onChange={onChange} />
        ))}
      </div>
    </section>
  );
}
