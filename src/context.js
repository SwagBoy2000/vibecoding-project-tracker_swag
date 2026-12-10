/**
 * M9 task-context: shared bits for the Context field.
 */

// Allowed values for Task.contextTool (PRD §5).
export const AI_TOOLS = ['Claude', 'ChatGPT', 'Cursor', 'Lovable', 'Replit', 'Other'];

// Pre-filled into every new task so the briefing has a shape from the start.
export const CONTEXT_TEMPLATE = `## Context

**Background**
What is this task and why does it matter?

**Constraints**
- Stack, design tokens, files that must not change…

**Tried so far**
Prompts that worked or failed, and what came out.

**Pick up**
The very next step for whoever (human or AI) takes this on.
`;

/**
 * M10 copy-context: turn a task into a Markdown briefing that reads naturally
 * when pasted into Claude / ChatGPT / Cursor.
 * `stages` is the STAGES list from App.jsx (for human-readable status labels).
 */
export function taskToMarkdown(task, stages = []) {
  const status = stages.find((s) => s.id === task.status)?.label ?? task.status;
  const meta = [
    `**Type:** ${task.type === 'bug' ? 'Bug' : 'Feature'}`,
    `**Status:** ${status}`,
    `**Owner:** ${task.assignee}`,
    task.dueDate && `**Due:** ${task.dueDate}`,
    task.contextTool && `**Last worked on in:** ${task.contextTool}`,
  ]
    .filter(Boolean)
    .join(' · ');

  const context = (task.context ?? '').trim();
  const contextBlock = !context
    ? '## Context\n\n_No context written yet._'
    : /^#{1,6}\s*context\b/i.test(context)
      ? context // already starts with its own "## Context" heading (template)
      : `## Context\n\n${context}`;

  return [
    `# Task: ${task.title}`,
    meta,
    '## Description',
    task.description?.trim() || '_No description._',
    contextBlock,
    '---',
    /\*\*pick up\*\*/i.test(context)
      ? "I'm picking this task up with you. Read the briefing above and continue from **Pick up**."
      : "I'm picking this task up with you. Read the briefing above and help me continue.",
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

/** "just now", "5 min ago", "2 h ago", "3 days ago" for an ISO timestamp. */
export function timeAgo(iso, now = new Date()) {
  const seconds = Math.max(0, Math.round((now - new Date(iso)) / 1000));
  if (seconds < 60) return 'just now';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? '1 day ago' : `${days} days ago`;
}
