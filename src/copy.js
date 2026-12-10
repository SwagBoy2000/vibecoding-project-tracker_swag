/**
 * Every user-facing string in The Block lives here: the "street crew" voice.
 * Components import COPY; no UI text should be hard-coded anywhere else.
 *
 * Rules:
 * - Only display text lives here. Stored values (status ids, 'feature' | 'bug',
 *   contextTool values, localStorage keys) never change, so old saved tasks
 *   keep loading.
 * - Emoji are decorative: keep them in a separate `emoji` field so components
 *   can render them with aria-hidden="true" next to the readable text.
 * - Strings with values in them are small functions.
 */
export const COPY = {
  app: {
    name: 'The Block',
    tagline: 'Every task got a corner.',
    tabTitle: 'The Block · Every task got a corner',
    // Not built yet: shown when the board only holds the mock tasks.
    welcome: "Welcome to the block. Let's get this bread.",
  },

  // Column labels stay exactly as PRD §7 locks them; the crew voice lives in
  // the empty states. `crewName` is kept for later use.
  columns: {
    todo: {
      label: 'To Do',
      crewName: 'On Deck',
      empty: { text: 'Nothing on deck. Suspicious.' },
    },
    'in-progress': {
      label: 'In Progress',
      crewName: 'On the Grind',
      empty: { text: "Nobody grindin'. Who's slacking?" },
    },
    review: {
      label: 'Review',
      crewName: 'Vibe Check',
      empty: { text: "Nothing to check. Y'all clean." },
    },
    done: {
      label: 'Done',
      crewName: 'Shipped',
      empty: { text: "Ain't shipped nothin' yet.", emphasis: 'Yet.' }, // emphasis renders in italics
    },
  },

  // Same labels on cards, in the modal and in the copied Markdown.
  types: {
    feature: { label: 'New Heat', tooltip: 'Feature' },
    bug: { label: 'Beef', tooltip: 'We got beef with this one.' },
  },

  due: {
    states: {
      safe: "Chillin'",
      warning: "Clock's tickin'",
      overdue: 'You late, fam',
      neutral: 'Handled',
    },
    // Detail after the state label on a card badge.
    inDays: (n) => `in ${n} days`,
    today: 'today',
    tomorrow: 'tomorrow',
    daysLate: (n) => (n === 1 ? '1 day' : `${n} days`),
    dueOn: (date) => `Due ${date}`,
    legend: 'Due-date legend',
  },

  modal: {
    newButton: 'New Hustle',
    titleCreate: 'Start a new hustle',
    titleEdit: 'Switch it up',
    save: 'Lock it in',
    cancel: 'Nah, never mind',
    close: 'Close',
    delete: 'Scrap it',
    deleteConfirm: "You sure? This one's gone for good.",
    deleteKeep: 'Keep it',
    fields: {
      title: 'Title',
      titlePlaceholder: 'What needs doing?',
      description: 'Description',
      descriptionPlaceholder: 'A line or two of detail.',
      type: 'Type',
      status: "Where it's at",
      assignee: "Who's got it",
      dueDate: 'Due date',
    },
    created: (date) => `Created ${date}`,
  },

  owner: {
    handoffPlaceholder: 'Pass it to…',
    handoffAria: (title) => `Pass "${title}" to…`,
    handoffToast: (initials) => `Passed to ${initials}. It's on them now.`,
    stripTitle: "Who's Driving",
    openCount: (n) => `${n} open`,
    roles: {
      human: 'You',
      aiEditor: 'AI · in the editor',
      aiChat: 'AI · in the chat',
    },
  },

  context: {
    label: 'The Backstory',
    hint: 'Markdown briefing: what the next AI (or future you) needs to pick this up.',
    toolLabel: "Who you rollin' with?",
    toolNone: 'None',
    lastTouched: (ago) => `last touched ${ago}`,
    neverTouched: 'not touched yet',
    insertTemplate: 'Insert template',
    template: `## What's the story
## The rules (constraints)
## Already tried
## Pick it up from here
`,
  },

  time: {
    justNow: 'just now',
    minutes: (n) => `${n}m ago`,
    hours: (n) => `${n}h ago`,
    days: (n) => `${n}d ago`,
  },

  copyContext: {
    button: 'Copy Context', // required by the hackathon spec: do not change
    hover: 'Put your AI on game',
    aria: (title) => `Copy Context for "${title}"`,
    success: { text: 'Copied. Go put your AI on game.', emoji: '📋' },
    failure: { text: "Couldn't copy. Your browser blocked the clipboard." },
    // The Markdown briefing that gets pasted into an AI chat.
    markdown: {
      intro: "Yo, here's the lowdown on this task:",
      taskHeading: (title) => `# Task: ${title}`,
      typeLabel: 'Type',
      statusLabel: 'Status',
      ownerLabel: 'Owner',
      dueLabel: 'Due',
      toolLabel: 'Last worked on in',
      descriptionHeading: '## Description',
      noDescription: '_No description._',
      contextHeading: '## Context',
      noContext: '_No context written yet._',
      outroPickUp: "I'm picking this task up with you. Read the briefing above and continue from **Pick it up from here**.",
      outro: "I'm picking this task up with you. Read the briefing above and help me continue.",
    },
  },

  anchors: {
    title: 'The Receipts',
    progress: (done, total) => `${done}/${total} locked in`,
    labels: {
      presentation: 'Presentation',
      demo: 'Demo',
      report: 'Report',
      documentation: 'Documentation',
    },
    empty: { text: 'No receipts yet' },
    filled: { text: 'Receipts in', emoji: '✅' },
    placeholder: 'Drop the link…',
    open: (label) => `Open ${label} link`,
    openTitle: 'Open in a new tab',
  },

  // M12 secret-sauce: Spotify embed player in the header.
  spotify: {
    label: 'On the speakers',
    iframeTitle: 'Spotify player: on the speakers',
    playing: 'Music playing',
    pausedState: 'Music paused',
    showPlayer: (name) => (name ? `Show the player: ${name}` : 'Show the player'),
    swap: 'Switch the playlist',
    recommended: 'Recommended',
    pasteLabel: 'Or paste any Spotify link',
    placeholder: 'Paste a Spotify playlist link…',
    invalid: "That ain't a Spotify link. Copy it from Share → Copy link.",
    save: 'Play it',
    cancel: 'Nah',
    reset: 'Back to the default',
  },

  system: {
    // Not built yet: toast when a card moves into Done.
    movedToDone: { text: 'Another one.', emoji: '🏆' },
    // Not built yet: shown when saving to localStorage fails.
    saveError: { text: "Somethin' broke. Not our fault. Probably." },
  },
};

/** Plain-text version of a { text, emoji } message (e.g. for title attributes). */
export function plain(message) {
  return message.emoji ? `${message.text} ${message.emoji}` : message.text;
}
