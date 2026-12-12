import fs from 'node:fs';
import path from 'node:path';
import { THEMES, FONT_SANS, FONT_MONO } from './theme.mjs';

const ASSETS_DIR = path.resolve(process.cwd(), 'assets');
const PROFILE_3D_DIR = path.resolve(process.cwd(), 'profile-3d-contrib');

function buildHeaderSvg(mode) {
  const t = THEMES[mode];
  const width = 960;
  const height = 165;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Alifian Zulfaani — Frontend Developer">
  <defs>
    <radialGradient id="topGlow-${mode}" cx="50%" cy="42%" r="48%">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0.12" />
      <stop offset="65%" stop-color="${t.accent}" stop-opacity="0.04" />
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="dividerGrad-${mode}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.border}" stop-opacity="0" />
      <stop offset="25%" stop-color="${t.accent}" stop-opacity="0.55" />
      <stop offset="50%" stop-color="${t.accentPurple}" stop-opacity="0.55" />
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

  <!-- Subtle background wash blending naturally into GitHub -->
  <rect x="0" y="0" width="${width}" height="${height}" fill="url(#topGlow-${mode})" />

  <!-- Subtle Status Pill -->
  <g transform="translate(345, 16)">
    <rect width="270" height="26" rx="13" fill="${t.pillBg}" stroke="${t.border}" stroke-width="1" />
    <circle class="pulse-ring" cx="16" cy="13" r="4.5" fill="${t.accentGreen}" />
    <circle cx="16" cy="13" r="3" fill="${t.accentGreen}" />
    <text x="29" y="17" font-family="${FONT_MONO}" font-size="10.5" font-weight="600" fill="${t.textSecondary}">2+ YOE FRONTEND · OPEN TO COLLAB</text>
  </g>

  <!-- Main Heading -->
  <text x="480" y="88" text-anchor="middle" font-family="${FONT_SANS}" font-size="40" font-weight="800" letter-spacing="-0.8" fill="${t.textPrimary}">
    Alifian Zulfaani<tspan class="cursor" fill="${t.accent}">_</tspan>
  </text>

  <!-- Clean Subtitle -->
  <text x="480" y="120" text-anchor="middle" font-family="${FONT_MONO}" font-size="14" font-weight="500" fill="${t.textSecondary}">
    <tspan fill="${t.accent}" font-weight="700">Frontend Developer</tspan> (Vue · Nuxt · React · Next.js)  <tspan fill="${t.textMuted}">|</tspan>  <tspan fill="${t.accentRose}" font-weight="600">Laravel</tspan>  <tspan fill="${t.textMuted}">|</tspan>  Clean Architecture
  </text>

  <!-- Subtle Gradient Hairline -->
  <rect x="80" y="152" width="800" height="1.5" rx="1" fill="url(#dividerGrad-${mode})" />
</svg>`;
}

function buildInitial3DSvg(mode) {
  const t = THEMES[mode];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 180" width="100%" role="img" aria-label="3D Contribution Skyline">
  <rect x="0.5" y="0.5" width="959" height="179" rx="10" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1" />
  <text x="480" y="84" text-anchor="middle" font-family="${FONT_MONO}" font-size="13.5" font-weight="700" fill="${t.accentGreen}">3D CONTRIBUTION SKYLINE READY</text>
  <text x="480" y="108" text-anchor="middle" font-family="${FONT_SANS}" font-size="12.5" fill="${t.textSecondary}">Auto-generated daily by GitHub Actions after push to main.</text>
</svg>`;
}

function main() {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  fs.mkdirSync(PROFILE_3D_DIR, { recursive: true });

  for (const mode of ['dark', 'light']) {
    fs.writeFileSync(path.join(ASSETS_DIR, `header-${mode}.svg`), buildHeaderSvg(mode), 'utf8');
  }

  const night3d = path.join(PROFILE_3D_DIR, 'profile-night-view.svg');
  const light3d = path.join(PROFILE_3D_DIR, 'profile-green-animate.svg');
  if (!fs.existsSync(night3d)) fs.writeFileSync(night3d, buildInitial3DSvg('dark'), 'utf8');
  if (!fs.existsSync(light3d)) fs.writeFileSync(light3d, buildInitial3DSvg('light'), 'utf8');

  console.log('Generated minimal header SVGs.');
}

main();
