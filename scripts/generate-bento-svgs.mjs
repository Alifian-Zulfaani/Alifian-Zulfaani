import fs from 'node:fs';
import path from 'node:path';
import {
  THEMES,
  FONT_SANS,
  FONT_MONO,
  escapeXml,
  renderDotPill,
} from './theme.mjs';

const ASSETS_DIR = path.resolve(process.cwd(), 'assets');
const PROFILE_3D_DIR = path.resolve(process.cwd(), 'profile-3d-contrib');

function renderPillRow(startX, y, gap, pills, t) {
  let x = startX;
  return pills
    .map(([label, color]) => {
      const rendered = renderDotPill(x, y, label, color, t);
      x += rendered.width + gap;
      return rendered.svg;
    })
    .join('');
}

function buildHeroSvg(mode) {
  const t = THEMES[mode];
  const width = 1200;
  const height = 310;

  const corePills = renderPillRow(
    34,
    236,
    10,
    [
      ['Vue 3', t.accentEmerald],
      ['Nuxt 3', t.accentEmerald],
      ['React', t.accentBlue],
      ['Next.js', t.accentIndigo],
      ['TypeScript', t.accentBlue],
      ['Laravel', t.accentRose],
    ],
    t,
  );

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Alifian Zulfaani - Frontend Developer Bento Hero">
  <defs>
    <pattern id="dotGrid-${mode}" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.1" fill="${t.gridDot}" opacity="0.65" />
    </pattern>
    <radialGradient id="glowBlue-${mode}" cx="20%" cy="20%" r="70%">
      <stop offset="0%" stop-color="${t.accentBlue}" stop-opacity="${t.glowOpacity}" />
      <stop offset="100%" stop-color="${t.accentBlue}" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="glowIndigo-${mode}" cx="85%" cy="80%" r="65%">
      <stop offset="0%" stop-color="${t.accentIndigo}" stop-opacity="${t.glowOpacity}" />
      <stop offset="100%" stop-color="${t.accentIndigo}" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="accentBar-${mode}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.accentBlue}" />
      <stop offset="50%" stop-color="${t.accentIndigo}" />
      <stop offset="100%" stop-color="${t.accentEmerald}" />
    </linearGradient>
    <clipPath id="leftCardClip-${mode}">
      <rect x="0" y="0" width="746" height="310" rx="20" />
    </clipPath>
    <clipPath id="rightCardClip-${mode}">
      <rect x="762" y="0" width="438" height="310" rx="20" />
    </clipPath>
  </defs>

  <style>
    @keyframes pulseDot {
      0%, 100% { transform: scale(1); opacity: 0.95; }
      50% { transform: scale(1.45); opacity: 0.4; }
    }
    @keyframes floatSlow {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-3px); }
    }
    .pulse-ring {
      animation: pulseDot 2.2s ease-in-out infinite;
      transform-box: fill-box;
      transform-origin: center;
    }
    .float-badge {
      animation: floatSlow 4.5s ease-in-out infinite;
    }
  </style>

  <!-- Left Hero Bento Card -->
  <g clip-path="url(#leftCardClip-${mode})">
    <rect x="0" y="0" width="746" height="310" rx="20" fill="${t.cardBg}" />
    <rect x="0" y="0" width="746" height="310" fill="url(#dotGrid-${mode})" />
    <rect x="0" y="0" width="746" height="310" fill="url(#glowBlue-${mode})" />
    <rect x="0" y="0" width="746" height="3.5" fill="url(#accentBar-${mode})" />
    <rect x="0.75" y="0.75" width="744.5" height="308.5" rx="19.5" fill="none" stroke="${t.border}" stroke-width="1.5" />

    <!-- Top Status Row -->
    <g transform="translate(34, 30)">
      <rect width="268" height="30" rx="15" fill="${t.pillBg}" stroke="${t.borderStrong}" stroke-width="1" />
      <circle class="pulse-ring" cx="18" cy="15" r="5" fill="${t.accentEmerald}" />
      <circle cx="18" cy="15" r="3.5" fill="${t.accentEmerald}" />
      <text x="32" y="19.5" font-family="${FONT_MONO}" font-size="11" font-weight="600" fill="${t.accentEmerald}">OPEN TO IMPACTFUL COLLABORATION</text>
    </g>

    <g transform="translate(546, 30)">
      <g class="float-badge">
        <rect width="166" height="30" rx="15" fill="${t.cardInset}" stroke="${t.borderStrong}" stroke-width="1" />
        <text x="83" y="19.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="${t.accentBlue}">2+ YEARS FRONTEND</text>
      </g>
    </g>

    <!-- Main Identity -->
    <text x="34" y="106" font-family="${FONT_SANS}" font-size="38" font-weight="800" letter-spacing="-0.8" fill="${t.textPrimary}">Alifian Zulfaani</text>
    <text x="34" y="138" font-family="${FONT_MONO}" font-size="15.5" font-weight="600" fill="${t.accentBlue}">Frontend Developer (2+ YOE) · Full-Stack Capable</text>

    <text x="34" y="174" font-family="${FONT_SANS}" font-size="14.5" fill="${t.textSecondary}">
      Turning complex requirements into scalable, maintainable web apps through clean separation of
    </text>
    <text x="34" y="197" font-family="${FONT_SANS}" font-size="14.5" fill="${t.textSecondary}">
      <tspan font-weight="700" fill="${t.textPrimary}">components</tspan>, <tspan font-weight="700" fill="${t.textPrimary}">composables</tspan>, <tspan font-weight="700" fill="${t.textPrimary}">services</tspan>, and <tspan font-weight="700" fill="${t.textPrimary}">strict TypeScript types</tspan>.
    </text>

    <!-- Core Stack Pills -->
    ${corePills}
  </g>

  <!-- Right Bento Card: Engineering Vitals -->
  <g clip-path="url(#rightCardClip-${mode})">
    <rect x="762" y="0" width="438" height="310" rx="20" fill="${t.cardBg}" />
    <rect x="762" y="0" width="438" height="310" fill="url(#glowIndigo-${mode})" />
    <rect x="762.75" y="0.75" width="436.5" height="308.5" rx="19.5" fill="none" stroke="${t.border}" stroke-width="1.5" />

    <!-- Header Bar -->
    <circle cx="792" cy="30" r="5" fill="${t.accentRose}" />
    <circle cx="809" cy="30" r="5" fill="${t.accentAmber}" />
    <circle cx="826" cy="30" r="5" fill="${t.accentEmerald}" />
    <text x="844" y="34" font-family="${FONT_MONO}" font-size="12" font-weight="600" fill="${t.textMuted}">engineer.profile.ts</text>

    <line x1="762" y1="52" x2="1200" y2="52" stroke="${t.border}" stroke-width="1" />

    <!-- 2x2 Mini Stat Bento inside Right Card -->
    <g transform="translate(784, 70)">
      <rect width="189" height="96" rx="14" fill="${t.cardInset}" stroke="${t.border}" stroke-width="1" />
      <text x="16" y="30" font-family="${FONT_MONO}" font-size="10.5" fill="${t.textMuted}">EXPERIENCE</text>
      <text x="16" y="64" font-family="${FONT_SANS}" font-size="29" font-weight="800" fill="${t.accentBlue}">2+ Yrs</text>
      <text x="16" y="83" font-family="${FONT_SANS}" font-size="11.5" fill="${t.textSecondary}">Production Frontend</text>
    </g>

    <g transform="translate(989, 70)">
      <rect width="189" height="96" rx="14" fill="${t.cardInset}" stroke="${t.border}" stroke-width="1" />
      <text x="16" y="30" font-family="${FONT_MONO}" font-size="10.5" fill="${t.textMuted}">SYSTEMS SHIPPED</text>
      <text x="16" y="64" font-family="${FONT_SANS}" font-size="29" font-weight="800" fill="${t.accentEmerald}">20+ Apps</text>
      <text x="16" y="83" font-family="${FONT_SANS}" font-size="11.5" fill="${t.textSecondary}">65+ Modules &amp; Portals</text>
    </g>

    <g transform="translate(784, 180)">
      <rect width="394" height="106" rx="14" fill="${t.cardInset}" stroke="${t.border}" stroke-width="1" />
      <text x="16" y="25" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="${t.accentIndigo}">ARCHITECTURAL SIGNATURE</text>
      <text x="16" y="48" font-family="${FONT_MONO}" font-size="11" fill="${t.textPrimary}">
        <tspan fill="${t.codeKeyword}">const</tspan> <tspan fill="${t.codeType}">stack</tspan> = [<tspan fill="${t.codeString}">'Vue/Nuxt'</tspan>, <tspan fill="${t.codeString}">'React/Next'</tspan>, <tspan fill="${t.codeString}">'Laravel'</tspan>]
      </text>
      <text x="16" y="69" font-family="${FONT_MONO}" font-size="11" fill="${t.textPrimary}">
        <tspan fill="${t.codeKeyword}">const</tspan> <tspan fill="${t.codeType}">core</tspan> = [<tspan fill="${t.codeString}">'component'</tspan>, <tspan fill="${t.codeString}">'composable'</tspan>, <tspan fill="${t.codeString}">'service'</tspan>, <tspan fill="${t.codeString}">'type'</tspan>]
      </text>
      <text x="16" y="91" font-family="${FONT_MONO}" font-size="10.8" fill="${t.textMuted}">// Reusable, decoupled, type-safe &amp; easy to maintain</text>
    </g>
  </g>
</svg>`;
}

function buildArchitectureSvg(mode) {
  const t = THEMES[mode];
  const width = 1200;
  const height = 390;

  const layers = [
    {
      num: '01',
      name: 'Pages & Views',
      sub: 'Route orchestration, auth middleware & 100vh UX flows',
      color: t.accentBlue,
      tags: ['Nuxt Pages', 'Next Router'],
    },
    {
      num: '02',
      name: 'UI Components',
      sub: 'Reusable atomic primitives, data tables & clean visual states',
      color: t.accentEmerald,
      tags: ['shadcn/Radix', 'TanStack'],
    },
    {
      num: '03',
      name: 'Composables & Hooks',
      sub: 'Decoupled reactive logic, filters, pagination & state',
      color: t.accentIndigo,
      tags: ['useFeature()', 'Pinia'],
    },
    {
      num: '04',
      name: 'Services & Validation',
      sub: 'Isolated API clients, SSO tokens & schema guards',
      color: t.accentAmber,
      tags: ['ofetch/Axios', 'Zod'],
    },
    {
      num: '05',
      name: 'Types & Contracts',
      sub: 'Strict TypeScript DTOs & shared domain interfaces',
      color: t.accentRose,
      tags: ['Strict TS', 'DTO Layer'],
    },
  ];

  const layerBlocks = layers
    .map((layer, idx) => {
      const y = 84 + idx * 58;
      return `
      <g transform="translate(30, ${y})">
        <rect width="632" height="48" rx="12" fill="${t.cardInset}" stroke="${t.border}" stroke-width="1" />
        <rect x="0" y="0" width="5" height="48" rx="2.5" fill="${layer.color}" />
        <text x="18" y="21" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="${layer.color}">${layer.num}</text>
        <text x="44" y="22" font-family="${FONT_SANS}" font-size="14" font-weight="700" fill="${t.textPrimary}">${escapeXml(layer.name)}</text>
        <text x="44" y="39" font-family="${FONT_SANS}" font-size="11.2" fill="${t.textSecondary}">${escapeXml(layer.sub)}</text>
        <g transform="translate(414, 12)">
          <rect width="98" height="24" rx="6" fill="${t.pillBg}" stroke="${t.borderStrong}" stroke-width="1" />
          <text x="49" y="16" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" fill="${t.textPrimary}">${escapeXml(layer.tags[0])}</text>
        </g>
        <g transform="translate(520, 12)">
          <rect width="100" height="24" rx="6" fill="${t.pillBg}" stroke="${layer.color}" stroke-opacity="0.45" stroke-width="1" />
          <text x="50" y="16" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" fill="${layer.color}">${escapeXml(layer.tags[1])}</text>
        </g>
      </g>
      ${idx < layers.length - 1 ? `<line x1="60" y1="${y + 48}" x2="60" y2="${y + 58}" class="flow-line" stroke="${layer.color}" stroke-width="2" stroke-dasharray="3 3" />` : ''}
      `;
    })
    .join('');

  const principles = [
    {
      title: 'Reusable & Modular by Design',
      desc: 'Presentational components stay lean; logic lives in composables/.',
      color: t.accentEmerald,
    },
    {
      title: 'Zero-Spaghetti API & DTO Layer',
      desc: 'Endpoints isolated in services/ with strict TS & Zod schemas.',
      color: t.accentBlue,
    },
    {
      title: 'Enterprise UX & Edge-Case Care',
      desc: 'Mobile-first layouts, server tables, SSO & conditional actions.',
      color: t.accentIndigo,
    },
    {
      title: 'Maintainable Team Conventions',
      desc: 'Predictable folders, @antfu/eslint rules & design system tokens.',
      color: t.accentAmber,
    },
  ];

  const principleCards = principles
    .map((p, idx) => {
      const y = 84 + idx * 72;
      return `
      <g transform="translate(734, ${y})">
        <rect width="436" height="60" rx="12" fill="${t.cardInset}" stroke="${t.border}" stroke-width="1" />
        <circle cx="22" cy="30" r="6" fill="${p.color}" fill-opacity="0.2" stroke="${p.color}" stroke-width="1.5" />
        <circle cx="22" cy="30" r="2.2" fill="${p.color}" />
        <text x="40" y="25" font-family="${FONT_SANS}" font-size="13.5" font-weight="700" fill="${t.textPrimary}">${escapeXml(p.title)}</text>
        <text x="40" y="44" font-family="${FONT_SANS}" font-size="11.5" fill="${t.textSecondary}">${escapeXml(p.desc)}</text>
      </g>
      `;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Clean Frontend Architecture Blueprint">
  <style>
    @keyframes dashFlow {
      to { stroke-dashoffset: -12; }
    }
    .flow-line {
      animation: dashFlow 1.2s linear infinite;
    }
  </style>

  <!-- Left Bento: Clean Architecture Layers -->
  <rect x="0" y="0" width="692" height="390" rx="20" fill="${t.cardBg}" />
  <rect x="0.75" y="0.75" width="690.5" height="388.5" rx="19.5" fill="none" stroke="${t.border}" stroke-width="1.5" />

  <text x="30" y="38" font-family="${FONT_MONO}" font-size="11.5" font-weight="700" fill="${t.accentBlue}">ARCHITECTURE BLUEPRINT</text>
  <text x="30" y="62" font-family="${FONT_SANS}" font-size="20" font-weight="800" fill="${t.textPrimary}">How I Structure Scalable Frontend Systems</text>
  <rect x="524" y="24" width="138" height="24" rx="12" fill="${t.pillBg}" stroke="${t.borderStrong}" stroke-width="1" />
  <text x="593" y="40" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="600" fill="${t.accentEmerald}">EASY TO MANAGE</text>

  ${layerBlocks}

  <!-- Right Bento: Engineering Principles -->
  <rect x="708" y="0" width="492" height="390" rx="20" fill="${t.cardBg}" />
  <rect x="708.75" y="0.75" width="490.5" height="388.5" rx="19.5" fill="none" stroke="${t.border}" stroke-width="1.5" />

  <text x="734" y="38" font-family="${FONT_MONO}" font-size="11.5" font-weight="700" fill="${t.accentIndigo}">ENGINEERING STANDARDS</text>
  <text x="734" y="62" font-family="${FONT_SANS}" font-size="20" font-weight="800" fill="${t.textPrimary}">What I Optimize For</text>

  ${principleCards}
</svg>`;
}

function buildStackBentoSvg(mode) {
  const t = THEMES[mode];
  const width = 1200;
  const height = 340;

  const stackGroups = [
    {
      label: 'FRONTEND CORE (2+ YRS)',
      color: t.accentEmerald,
      items: ['Vue 3', 'Nuxt 3', 'React', 'Next.js', 'TypeScript'],
    },
    {
      label: 'UI SYSTEMS & DATA VIZ',
      color: t.accentBlue,
      items: ['Tailwind', 'UnoCSS', 'shadcn/Radix', 'TanStack Table', 'Unovis'],
    },
    {
      label: 'STATE, VALIDATION & API',
      color: t.accentIndigo,
      items: ['Pinia', 'Zod', 'VeeValidate', 'ofetch/Axios', 'Supabase'],
    },
    {
      label: 'BACKEND, DB & TOOLING',
      color: t.accentRose,
      items: ['Laravel', 'CodeIgniter', 'PostgreSQL', 'MySQL', 'Google Stitch'],
    },
  ];

  const groupBlocks = stackGroups
    .map((g, idx) => {
      const y = 78 + idx * 62;
      let curX = 30;
      const pills = g.items
        .map((item) => {
          const w = Math.round(item.length * 7.1 + 20);
          const svg = `
            <g transform="translate(${curX}, ${y + 18})">
              <rect width="${w}" height="28" rx="8" fill="${t.cardInset}" stroke="${t.borderStrong}" stroke-width="1" />
              <text x="${w / 2}" y="18" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" font-weight="600" fill="${t.textPrimary}">${escapeXml(item)}</text>
            </g>`;
          curX += w + 8;
          return svg;
        })
        .join('');

      return `
        <text x="30" y="${y + 10}" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="${g.color}">${escapeXml(g.label)}</text>
        ${pills}
      `;
    })
    .join('');

  const domains = [
    {
      badge: 'ENTERPRISE',
      title: 'Affiliate, MLM & Commission Tax Suites',
      detail: 'Nuxt 3 + TS dashboards, tax/referral reports & role-based admin UIs.',
      color: t.accentBlue,
    },
    {
      badge: 'E-LEARNING',
      title: 'Mobile-to-Web SSO Course Portals',
      detail: 'Token-based SSO handoff, protected routes & custom error UX.',
      color: t.accentIndigo,
    },
    {
      badge: 'COMMERCE',
      title: 'Booking, Refund & Storefront Systems',
      detail: 'Conditional refund flows, booking panels, Supabase & mobile UX.',
      color: t.accentEmerald,
    },
    {
      badge: 'AI & FULLSTACK',
      title: 'AI Finance, MindLog & Laravel Portals',
      detail: 'AI-assisted personal finance & journaling apps + Laravel systems.',
      color: t.accentAmber,
    },
  ];

  const domainBlocks = domains
    .map((d, idx) => {
      const y = 78 + idx * 62;
      return `
      <g transform="translate(612, ${y})">
        <rect width="558" height="52" rx="12" fill="${t.cardInset}" stroke="${t.border}" stroke-width="1" />
        <rect x="12" y="14" width="102" height="22" rx="6" fill="${t.pillBg}" stroke="${d.color}" stroke-opacity="0.5" stroke-width="1" />
        <text x="63" y="29" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="${d.color}">${escapeXml(d.badge)}</text>
        <text x="126" y="23" font-family="${FONT_SANS}" font-size="13.5" font-weight="700" fill="${t.textPrimary}">${escapeXml(d.title)}</text>
        <text x="126" y="40" font-family="${FONT_SANS}" font-size="11.2" fill="${t.textSecondary}">${escapeXml(d.detail)}</text>
      </g>
      `;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Tech Arsenal and Shipped Domains">
  <!-- Left Bento: Tech Stack -->
  <rect x="0" y="0" width="570" height="340" rx="20" fill="${t.cardBg}" />
  <rect x="0.75" y="0.75" width="568.5" height="338.5" rx="19.5" fill="none" stroke="${t.border}" stroke-width="1.5" />
  <text x="30" y="34" font-family="${FONT_MONO}" font-size="11.5" font-weight="700" fill="${t.accentEmerald}">TECH ARSENAL</text>
  <text x="30" y="56" font-family="${FONT_SANS}" font-size="19" font-weight="800" fill="${t.textPrimary}">Production Stack &amp; Ecosystem</text>
  ${groupBlocks}

  <!-- Right Bento: Shipped Domains -->
  <rect x="586" y="0" width="614" height="340" rx="20" fill="${t.cardBg}" />
  <rect x="586.75" y="0.75" width="612.5" height="338.5" rx="19.5" fill="none" stroke="${t.border}" stroke-width="1.5" />
  <text x="612" y="34" font-family="${FONT_MONO}" font-size="11.5" font-weight="700" fill="${t.accentBlue}">PROVEN TRACK RECORD</text>
  <text x="612" y="56" font-family="${FONT_SANS}" font-size="19" font-weight="800" fill="${t.textPrimary}">Domains &amp; Systems Built (20+ Projects)</text>
  ${domainBlocks}
</svg>`;
}

function buildInitial3DSvg(mode) {
  const t = THEMES[mode];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 200" width="100%" role="img" aria-label="3D Contribution Skyline">
  <rect x="0" y="0" width="1200" height="200" rx="20" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1.5" />
  <text x="600" y="88" text-anchor="middle" font-family="${FONT_MONO}" font-size="15" font-weight="700" fill="${t.accentEmerald}">3D CONTRIBUTION SKYLINE READY</text>
  <text x="600" y="118" text-anchor="middle" font-family="${FONT_SANS}" font-size="13.5" fill="${t.textSecondary}">Auto-generated by GitHub Actions (yoshi389111/github-profile-3d-contrib) after push to main.</text>
</svg>`;
}

function main() {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  fs.mkdirSync(PROFILE_3D_DIR, { recursive: true });

  for (const mode of ['dark', 'light']) {
    fs.writeFileSync(path.join(ASSETS_DIR, `hero-${mode}.svg`), buildHeroSvg(mode), 'utf8');
    fs.writeFileSync(path.join(ASSETS_DIR, `architecture-${mode}.svg`), buildArchitectureSvg(mode), 'utf8');
    fs.writeFileSync(path.join(ASSETS_DIR, `stack-bento-${mode}.svg`), buildStackBentoSvg(mode), 'utf8');
  }

  const night3d = path.join(PROFILE_3D_DIR, 'profile-night-view.svg');
  const light3d = path.join(PROFILE_3D_DIR, 'profile-green-animate.svg');
  if (!fs.existsSync(night3d)) fs.writeFileSync(night3d, buildInitial3DSvg('dark'), 'utf8');
  if (!fs.existsSync(light3d)) fs.writeFileSync(light3d, buildInitial3DSvg('light'), 'utf8');

  console.log('Generated Bento & initial 3D SVGs.');
}

main();
