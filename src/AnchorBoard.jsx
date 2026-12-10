import { ExternalLink, Gem, NotebookPen, Radio, Speaker } from 'lucide-react';

/**
 * M11 project-deliverables: four pinned slots for the final-project
 * deliverables, always above the Kanban (PRD §3, §5 Anchor model).
 */

/** @type {{id: 'presentation'|'demo'|'report'|'documentation', label: string, url: string|null}[]} */
export const DEFAULT_ANCHORS = [
  { id: 'presentation', label: 'Presentation', url: null },
  { id: 'demo', label: 'Demo', url: null },
  { id: 'report', label: 'Report', url: null },
  { id: 'documentation', label: 'Documentation', url: null },
];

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

  return (
    <div
      className={`rounded-md border bg-surface-card p-3 transition-colors ${
        filled ? 'border-brand-primary/70' : 'border-surface-border'
      }`}
    >
      <div className="mb-2 flex items-center gap-2">
        <Icon className="h-4 w-4 text-brand-primary" aria-hidden="true" />
        <label htmlFor={inputId} className="text-sm font-medium text-text-primary">
          {anchor.label}
        </label>
        {/* Status dot: hollow = empty, solid gold = link dropped */}
        <span
          role="img"
          aria-label={filled ? 'Link added' : 'No link yet'}
          title={filled ? 'Link added' : 'No link yet'}
          className={`ml-auto h-2.5 w-2.5 rounded-full border ${
            filled ? 'border-brand-primary bg-brand-primary' : 'border-text-muted bg-transparent'
          }`}
        />
      </div>

      <div className="flex items-center gap-1.5">
        <input
          id={inputId}
          type="url"
          inputMode="url"
          placeholder="Paste the link…"
          value={anchor.url ?? ''}
          onChange={(e) => onChange(anchor.id, e.target.value)}
          className="min-w-0 flex-1 rounded border border-surface-border bg-surface-page px-2 py-1 font-mono text-[11px] text-text-primary placeholder:text-text-muted focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary"
        />
        {isLink(anchor.url) && (
          <a
            href={anchor.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${anchor.label} link`}
            title="Open in a new tab"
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
          The Deliverables
        </h2>
        <span className="font-mono text-xs text-text-muted">
          {done}/{anchors.length} locked in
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
