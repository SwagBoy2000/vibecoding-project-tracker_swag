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
