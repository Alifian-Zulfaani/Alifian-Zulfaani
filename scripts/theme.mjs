export const THEMES = {
  dark: {
    bgCanvas: '#090d16',
    cardBg: '#0f1624',
    cardBgAlt: '#131c2e',
    cardInset: '#0b101b',
    border: '#1f2d45',
    borderStrong: '#2c4166',
    gridDot: '#1e2b42',
    textPrimary: '#f1f5f9',
    textSecondary: '#94a3b8',
    textMuted: '#64748b',
    accentBlue: '#38bdf8',
    accentIndigo: '#818cf8',
    accentEmerald: '#34d399',
    accentAmber: '#fbbf24',
    accentRose: '#fb7185',
    pillBg: '#162238',
    pillBorder: '#283c5e',
    glowOpacity: '0.18',
    codeKeyword: '#c084fc',
    codeString: '#34d399',
    codeType: '#38bdf8',
  },
  light: {
    bgCanvas: '#f8fafc',
    cardBg: '#ffffff',
    cardBgAlt: '#f1f5f9',
    cardInset: '#f8fafc',
    border: '#e2e8f0',
    borderStrong: '#cbd5e1',
    gridDot: '#cbd5e1',
    textPrimary: '#0f172a',
    textSecondary: '#475569',
    textMuted: '#64748b',
    accentBlue: '#0284c7',
    accentIndigo: '#4f46e5',
    accentEmerald: '#059669',
    accentAmber: '#d97706',
    accentRose: '#e11d48',
    pillBg: '#f1f5f9',
    pillBorder: '#cbd5e1',
    glowOpacity: '0.12',
    codeKeyword: '#7c3aed',
    codeString: '#059669',
    codeType: '#0284c7',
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

export function measureMonoPill(text, paddingX = 12, charWidth = 7.3, withDot = true) {
  const dotSpace = withDot ? 14 : 0;
  return Math.round(text.length * charWidth + paddingX * 2 + dotSpace);
}

export function renderDotPill(x, y, text, color, t, options = {}) {
  const height = options.height ?? 28;
  const width = measureMonoPill(text, options.paddingX ?? 12, options.charWidth ?? 7.3, true);
  return {
    width,
    svg: `
    <g transform="translate(${x}, ${y})">
      <rect width="${width}" height="${height}" rx="${height / 2}" fill="${t.pillBg}" stroke="${color}" stroke-opacity="0.45" stroke-width="1" />
      <circle cx="13" cy="${height / 2}" r="3.2" fill="${color}" />
      <text x="23" y="${height / 2 + 4}" font-family="${FONT_MONO}" font-size="11.5" font-weight="600" fill="${t.textPrimary}">${escapeXml(text)}</text>
    </g>`,
  };
}
