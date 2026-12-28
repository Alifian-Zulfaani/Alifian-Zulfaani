import fs from 'node:fs';
import path from 'node:path';
import { THEMES, FONT_SANS, FONT_MONO } from './theme.mjs';

const ASSETS_DIR = path.resolve(process.cwd(), 'assets');

function buildHeaderSvg(mode) {
  const t = THEMES[mode];
  const width = 960;
  const height = 165;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Alifian Zulfaani — Full Stack Developer">
  <defs>
    <radialGradient id="topGlow-${mode}" cx="50%" cy="42%" r="48%">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0.14" />
      <stop offset="65%" stop-color="${t.accentSky}" stop-opacity="0.05" />
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="dividerGrad-${mode}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.border}" stop-opacity="0" />
      <stop offset="25%" stop-color="${t.accent}" stop-opacity="0.65" />
      <stop offset="50%" stop-color="${t.accentSky}" stop-opacity="0.6" />
      <stop offset="75%" stop-color="${t.accentGreen}" stop-opacity="0.55" />
      <stop offset="100%" stop-color="${t.border}" stop-opacity="0" />
    </linearGradient>
  </defs>

  <style>
    @keyframes pulse {
      0%, 100% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.45); opacity: 0.35; }
    }
    @keyframes blinkCursor {
      0%, 49% { opacity: 1; }
      50%, 100% { opacity: 0; }
    }
    .pulse-ring {
      animation: pulse 2.2s ease-in-out infinite;
      transform-box: fill-box;
      transform-origin: center;
    }
    .cursor {
      animation: blinkCursor 1.1s steps(1) infinite;
    }
  </style>

  <!-- Subtle radial glow blending into GitHub canvas -->
  <rect x="0" y="0" width="${width}" height="${height}" fill="url(#topGlow-${mode})" />

  <!-- Status Pill synced with Portfolio -->
  <g transform="translate(324, 16)">
    <rect width="312" height="26" rx="13" fill="${t.pillBg}" stroke="${t.border}" stroke-width="1" />
    <circle class="pulse-ring" cx="16" cy="13" r="4.5" fill="${t.accentGreen}" />
    <circle cx="16" cy="13" r="3" fill="${t.accentGreen}" />
    <text x="29" y="17" font-family="${FONT_MONO}" font-size="10.5" font-weight="600" fill="${t.textSecondary}">AVAILABLE FOR HIRE · 2+ YRS EXPERIENCE</text>
  </g>

  <!-- Main Heading -->
  <text x="480" y="88" text-anchor="middle" font-family="${FONT_SANS}" font-size="40" font-weight="800" letter-spacing="-0.8" fill="${t.textPrimary}">
    Alifian Zulfaani<tspan class="cursor" fill="${t.accent}">_</tspan>
  </text>

  <!-- Full-Stack Branding Subtitle -->
  <text x="480" y="120" text-anchor="middle" font-family="${FONT_MONO}" font-size="13.5" font-weight="500" fill="${t.textSecondary}">
    <tspan fill="${t.accent}" font-weight="700">Full Stack Developer</tspan>  <tspan fill="${t.textMuted}">·</tspan>  Vue · Nuxt · React · Next.js  <tspan fill="${t.textMuted}">|</tspan>  <tspan fill="${t.accentSky}" font-weight="600">Laravel &amp; Node.js</tspan>
  </text>

  <!-- Subtle Gradient Hairline -->
  <rect x="80" y="152" width="800" height="1.5" rx="1" fill="url(#dividerGrad-${mode})" />
</svg>`;
}

function main() {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  for (const mode of ['dark', 'light']) {
    fs.writeFileSync(path.join(ASSETS_DIR, `header-${mode}.svg`), buildHeaderSvg(mode), 'utf8');
  }
  console.log('Generated synced Full-Stack header SVGs.');
}

main();
