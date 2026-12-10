import { useEffect, useRef, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { TYPE_STYLES, TypeChip } from './taskTypes.jsx';
import { AI_TOOLS, CONTEXT_TEMPLATE, timeAgo } from './context.js';
import { COPY } from './copy.js';
import CopyContextButton from './CopyContextButton.jsx';

/**
 * Add / edit modal for a single task (M5 crud-modal).
 *
 * - `task` is the task being edited, or null when creating a new one.
 * - `onSave` receives the full task object (new or updated).
 * - `onDelete` receives the task id; only shown in edit mode.
 *
 * Styling follows DESIGN.md §4: centered, max-w-md, velvet panel with a thin
 * gold top border and a blackletter title, over a 70% black backdrop.
 */

const FIELD =
  'w-full rounded-md border border-surface-border bg-surface-page px-3 py-2 text-sm text-text-primary ' +
  'placeholder:text-text-muted focus:border-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent';
const LABEL = 'mb-1 block text-xs font-medium text-text-muted';

export default function TaskModal({ task, stages, team, onSave, onDelete, onClose, onCopied }) {
  const isEdit = Boolean(task);
  const [form, setForm] = useState(() => ({
    title: task?.title ?? '',
    description: task?.description ?? '',
    type: task?.type ?? 'feature',
    status: task?.status ?? 'todo',
    assignee: task?.assignee ?? team[0],
    dueDate: task?.dueDate ?? '',
    // M9 task-context: new tasks start from the template; existing ones keep theirs.
    context: task ? task.context ?? '' : CONTEXT_TEMPLATE,
    contextTool: task?.contextTool ?? '',
    contextUpdatedAt: task?.contextUpdatedAt ?? null,
  }));
  const [confirmDelete, setConfirmDelete] = useState(false);
  const titleRef = useRef(null);

  // Focus the title on open, close on Escape.
  useEffect(() => {
    titleRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  // Any edit to the Context text stamps contextUpdatedAt automatically.
  const setContext = (value) =>
    setForm((f) => ({ ...f, context: value, contextUpdatedAt: new Date().toISOString() }));
  const canSave = form.title.trim().length > 0;

  function handleSubmit(e) {
    e.preventDefault();
    if (!canSave) return;
    onSave({
      ...task, // keeps id, createdDate and any later fields (context, …) when editing
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      dueDate: form.dueDate || null,
      contextTool: form.contextTool || null,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-lg border border-surface-border border-t-2 border-t-brand-primary bg-surface-card p-6 shadow-2xl"
      >
        <header className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 id="task-modal-title" className="font-gothic text-[26px] leading-none text-brand-primary">
              {isEdit ? COPY.modal.titleEdit : COPY.modal.titleCreate}
            </h2>
            <TypeChip type={form.type} />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={COPY.modal.close}
            className="rounded-md p-1 text-text-muted hover:text-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="space-y-4">
          <div>
            <label htmlFor="task-title" className={LABEL}>{COPY.modal.fields.title}</label>
            <input
              id="task-title"
              ref={titleRef}
              className={FIELD}
              value={form.title}
              onChange={set('title')}
              placeholder={COPY.modal.fields.titlePlaceholder}
              required
            />
          </div>

          <div>
            <label htmlFor="task-description" className={LABEL}>{COPY.modal.fields.description}</label>
            <textarea
              id="task-description"
              className={`${FIELD} min-h-[80px] resize-y`}
              value={form.description}
              onChange={set('description')}
              placeholder={COPY.modal.fields.descriptionPlaceholder}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="task-type" className={LABEL}>{COPY.modal.fields.type}</label>
              <select
                id="task-type"
                className={`${FIELD} border-l-[3px] ${TYPE_STYLES[form.type].stripe}`}
                value={form.type}
                onChange={set('type')}
              >
                {Object.entries(TYPE_STYLES).map(([value, s]) => (
                  <option key={value} value={value}>{s.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="task-status" className={LABEL}>{COPY.modal.fields.status}</label>
              <select id="task-status" className={FIELD} value={form.status} onChange={set('status')}>
                {stages.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="task-assignee" className={LABEL}>{COPY.modal.fields.assignee}</label>
              <select id="task-assignee" className={FIELD} value={form.assignee} onChange={set('assignee')}>
                {team.map((name) => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="task-due" className={LABEL}>{COPY.modal.fields.dueDate}</label>
              <input
                id="task-due"
                type="date"
                className={`${FIELD} [color-scheme:dark]`}
                value={form.dueDate}
                onChange={set('dueDate')}
              />
            </div>
          </div>

          {isEdit && (
            <p className="font-mono text-[11px] text-text-muted">{COPY.modal.created(task.createdDate)}</p>
          )}

          {/* M9 task-context: curated briefing for the next AI teammate (or future you) */}
          <section className="border-t border-surface-border pt-4">
            <div className="mb-1 flex items-baseline justify-between gap-2">
              <label htmlFor="task-context" className="font-gothic text-xl leading-none text-brand-primary">
                {COPY.context.label}
              </label>
              <CopyContextButton
                // copies what's in the form right now, including unsaved edits
                task={{ ...task, ...form, contextTool: form.contextTool || null }}
                stages={stages}
                onCopied={onCopied}
                size="md"
              />
            </div>
            <p className="mb-1 font-mono text-[11px] text-text-muted" aria-live="polite">
              {form.contextUpdatedAt
                ? COPY.context.lastTouched(timeAgo(form.contextUpdatedAt))
                : COPY.context.neverTouched}
            </p>
            <p className="mb-2 text-xs text-text-muted">
              {COPY.context.hint}
            </p>
            <textarea
              id="task-context"
              className={`${FIELD} min-h-[180px] resize-y font-mono text-xs leading-relaxed`}
              value={form.context}
              onChange={(e) => setContext(e.target.value)}
              placeholder={CONTEXT_TEMPLATE}
            />
            {!form.context.trim() && (
              <button
                type="button"
                onClick={() => setContext(CONTEXT_TEMPLATE)}
                className="mt-1 text-xs text-brand-accent hover:underline"
              >
                {COPY.context.insertTemplate}
              </button>
            )}

            <div className="mt-3 w-1/2">
              <label htmlFor="task-context-tool" className={LABEL}>{COPY.context.toolLabel}</label>
              <select
                id="task-context-tool"
                className={FIELD}
                value={form.contextTool}
                onChange={set('contextTool')}
              >
                <option value="">{COPY.context.toolNone}</option>
                {AI_TOOLS.map((tool) => (
                  <option key={tool} value={tool}>{tool}</option>
                ))}
              </select>
            </div>
          </section>
        </div>

        <footer className="mt-6 flex items-center gap-2">
          {isEdit &&
            (confirmDelete ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-due-overdue">{COPY.modal.deleteConfirm}</span>
                <button
                  type="button"
                  onClick={() => onDelete(task.id)}
                  className="rounded-md bg-due-overdue px-3 py-1.5 text-xs font-semibold text-text-primary hover:brightness-110"
                >
                  {COPY.modal.delete}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-2 py-1.5 text-xs text-text-muted hover:text-brand-accent"
                >
                  {COPY.modal.deleteKeep}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="flex items-center gap-1 rounded-md px-2 py-1.5 text-xs text-text-muted hover:text-due-overdue"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                {COPY.modal.delete}
              </button>
            ))}

          {!confirmDelete && (
            <div className="ml-auto flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-brand-accent/60 px-4 py-2 text-sm text-brand-accent hover:bg-brand-accent/10"
              >
                {COPY.modal.cancel}
              </button>
              <button
                type="submit"
                disabled={!canSave}
                className="rounded-md bg-brand-primary px-4 py-2 text-sm font-semibold text-surface-page hover:bg-brand-accent disabled:hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40"
              >
                {COPY.modal.save}
              </button>
            </div>
          )}
        </footer>
      </form>
    </div>
  );
}
