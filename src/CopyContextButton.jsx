import { Copy } from 'lucide-react';
import { copyText, taskToMarkdown } from './context.js';
import { COPY } from './copy.js';

/**
 * M10 copy-context: copies the task as a Markdown briefing.
 * Rose-gold ghost button (DESIGN.md §2: brand-accent outlines the Copy Context button).
 * `onCopied(ok)` lets the app show the toast.
 */
export default function CopyContextButton({ task, stages, onCopied, size = 'sm' }) {
  async function handleClick(e) {
    e.stopPropagation();
    const ok = await copyText(taskToMarkdown(task, stages));
    onCopied?.(ok);
  }

  const dims = size === 'md' ? 'px-3 py-1.5 text-xs' : 'px-1.5 py-0.5 text-[11px]';
  return (
    <button
      type="button"
      onClick={handleClick}
      title={COPY.copyContext.hover}
      aria-label={COPY.copyContext.aria(task.title || '')}
      className={`inline-flex shrink-0 items-center gap-1 rounded border border-brand-accent/60 text-brand-accent hover:bg-brand-accent/10 focus:outline-none focus:ring-1 focus:ring-brand-accent ${dims}`}
    >
      <Copy className="h-3 w-3" aria-hidden="true" />
      {COPY.copyContext.button}
    </button>
  );
}
