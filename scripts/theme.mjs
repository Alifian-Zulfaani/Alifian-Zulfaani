export const THEMES = {
  dark: {
    canvas: '#0d1117',
    cardBg: '#0d1117',
    cardBgSoft: '#161b22',
    border: '#30363d',
    textPrimary: '#e6edf3',
    textSecondary: '#8b949e',
    textMuted: '#6e7681',
    accent: '#38bdf8',
    accentGreen: '#3fb950',
    accentAmber: '#d29922',
    accentPurple: '#a371f7',
    accentRose: '#f778ba',
    pillBg: '#161b22',
    trackBg: '#21262d',
  },
  light: {
    canvas: '#ffffff',
    cardBg: '#ffffff',
    cardBgSoft: '#f6f8fa',
    border: '#d0d7de',
    textPrimary: '#1f2328',
    textSecondary: '#656d76',
    textMuted: '#8c959f',
    accent: '#0969da',
    accentGreen: '#1a7f37',
    accentAmber: '#9a6700',
    accentPurple: '#8250df',
    accentRose: '#bf3989',
    pillBg: '#f6f8fa',
    trackBg: '#eaeef2',
  },
};

export const FONT_SANS = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";
export const FONT_MONO = "'Cascadia Code', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

export function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
