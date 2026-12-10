import { COPY } from './copy.js';

/**
 * M9 task-context + M10 copy-context: shared logic for the Context field.
 * All wording comes from src/copy.js.
 */

// Allowed values for Task.contextTool (PRD §5). These are stored values: never rename.
export const AI_TOOLS = ['Claude', 'ChatGPT', 'Cursor', 'Lovable', 'Replit', 'Other'];

// Pre-filled into every new task so the briefing has a shape from the start.
export const CONTEXT_TEMPLATE = COPY.context.template;

/**
 * Turn a task into a Markdown briefing that reads naturally when pasted into
 * Claude / ChatGPT / Cursor.
 * `stages` is the STAGES list from App.jsx (for human-readable status labels).
 */
export function taskToMarkdown(task, stages = []) {
  const md = COPY.copyContext.markdown;
  const status = stages.find((s) => s.id === task.status)?.label ?? task.status;
  const type = COPY.types[task.type] ?? COPY.types.feature;

  const meta = [
    `**${md.typeLabel}:** ${type.label} (${task.type})`,
    `**${md.statusLabel}:** ${status}`,
    `**${md.ownerLabel}:** ${task.assignee}`,
    task.dueDate && `**${md.dueLabel}:** ${task.dueDate}`,
    task.contextTool && `**${md.toolLabel}:** ${task.contextTool}`,
  ]
    .filter(Boolean)
    .join(' · ');

  const context = (task.context ?? '').trim();
  let contextBlock;
  if (!context) {
    contextBlock = `${md.contextHeading}\n\n${md.noContext}`;
  } else if (/^#{1,6}\s*context\b/i.test(context)) {
    contextBlock = context; // already has its own "## Context" heading
  } else {
    // Nest the template's "## …" headings one level under "## Context".
    contextBlock = `${md.contextHeading}\n\n${context.replace(/^(#{1,5})(\s)/gm, '#$1$2')}`;
  }

  const hasPickUp = /pick it up from here|\*\*pick up\*\*/i.test(context);

  return [
    md.intro,
    md.taskHeading(task.title),
    meta,
    md.descriptionHeading,
    task.description?.trim() || md.noDescription,
    contextBlock,
    '---',
    hasPickUp ? md.outroPickUp : md.outro,
  ].join('\n\n') + '\n';
}

/** Copy text to the clipboard; falls back to execCommand on older/insecure pages. */
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

/** "just now", "5m ago", "2h ago", "3d ago" for an ISO timestamp. */
export function timeAgo(iso, now = new Date()) {
  const t = COPY.time;
  const seconds = Math.max(0, Math.round((now - new Date(iso)) / 1000));
  if (seconds < 60) return t.justNow;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return t.minutes(minutes);
  const hours = Math.round(minutes / 60);
  if (hours < 24) return t.hours(hours);
  return t.days(Math.round(hours / 24));
}
