// Inline SVG icon set — no emojis, no external icon library.
import React from 'react';

const base = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

export const IconUser = (p) => (
  <svg {...base} {...p}><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/></svg>
);

export const IconMoney = (p) => (
  <svg {...base} {...p}><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M7 9v6M17 9v6"/></svg>
);

export const IconImage = (p) => (
  <svg {...base} {...p}><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
);

export const IconUpload = (p) => (
  <svg {...base} {...p}><path d="M12 16V4M7 9l5-5 5 5"/><path d="M5 20h14"/></svg>
);

export const IconDownload = (p) => (
  <svg {...base} {...p}><path d="M12 4v12M7 11l5 5 5-5"/><path d="M5 20h14"/></svg>
);

export const IconStamp = (p) => (
  <svg {...base} {...p}><path d="M12 3v6"/><path d="M9 9h6l1 5H8z"/><rect x="4" y="17" width="16" height="3" rx="1"/></svg>
);

export const IconSparkle = (p) => (
  <svg {...base} {...p}><path d="M12 3l1.6 4.6L18 9l-4.4 1.4L12 15l-1.6-4.6L6 9l4.4-1.4z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/></svg>
);

export const IconAlign = (p) => (
  <svg {...base} {...p}><path d="M3 6h18M3 12h12M3 18h18"/></svg>
);

export const IconSkull = (p) => (
  <svg {...base} {...p}><path d="M12 2a8 8 0 0 0-8 8v4l2 2v3a1 1 0 0 0 1 1h2v-3h2v3h2v-3h2v3h2a1 1 0 0 0 1-1v-3l2-2v-4a8 8 0 0 0-8-8z"/><circle cx="9" cy="11" r="1.5"/><circle cx="15" cy="11" r="1.5"/></svg>
);

export const IconRefresh = (p) => (
  <svg {...base} {...p}><path d="M3 12a9 9 0 0 1 15.5-6.3L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.3L3 16"/><path d="M3 21v-5h5"/></svg>
);

export const IconGitHub = (p) => (
  <svg {...base} {...p}><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2z"/></svg>
);

export const IconCheck = (p) => (
  <svg {...base} {...p}><path d="M5 12l5 5L20 7"/></svg>
);

export const IconX = (p) => (
  <svg {...base} {...p}><path d="M6 6l12 12M18 6L6 18"/></svg>
);

export const IconChevronDown = (p) => (
  <svg {...base} {...p}><path d="M6 9l6 6 6-6"/></svg>
);
