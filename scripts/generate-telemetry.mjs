import fs from 'node:fs';
import path from 'node:path';
import {
  THEMES,
  FONT_SANS,
  FONT_MONO,
  escapeXml,
} from './theme.mjs';

const USERNAME = process.env.GITHUB_USERNAME || 'Alifian-Zulfaani';
const TOKEN = process.env.GITHUB_TOKEN || '';
const ASSETS_DIR = path.resolve(process.cwd(), 'assets');

const LANG_COLORS = {
  TypeScript: '#3178c6',
  Vue: '#41b883',
  JavaScript: '#f1e05a',
  PHP: '#777bb4',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Blade: '#f7523f',
  Python: '#3572a5',
};

function getHeaders(extra = {}) {
  const headers = {
    'User-Agent': 'Alifian-Zulfaani-Profile-Telemetry',
    Accept: 'application/vnd.github+json',
    ...extra,
  };
  if (TOKEN) {
    headers.Authorization = `Bearer ${TOKEN}`;
  }
  return headers;
}

async function fetchJson(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: getHeaders(options.headers),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return res.json();
}

async function fetchTelemetryData() {
  let user = null;
  let repos = [];
  let contributions = null;

  if (TOKEN) {
    try {
      const query = `
        query($login: String!) {
          user(login: $login) {
            name
            followers { totalCount }
            repositories(first: 100, ownerAffiliations: OWNER, isFork: false, orderBy: { field: PUSHED_AT, direction: DESC }) {
              totalCount
              nodes {
                name
                description
                stargazerCount
                forkCount
                pushedAt
                url
                primaryLanguage { name color }
                languages(first: 6, orderBy: { field: SIZE, direction: DESC }) {
                  edges {
                    size
                    node { name color }
                  }
                }
              }
            }
            contributionsCollection {
              totalCommitContributions
              totalPullRequestContributions
              contributionCalendar {
                totalContributions
              }
            }
          }
        }
      `;
      const gql = await fetchJson('https://api.github.com/graphql', {
        method: 'POST',
        body: JSON.stringify({ query, variables: { login: USERNAME } }),
      });
      const u = gql?.data?.user;
      if (u) {
        user = {
          publicRepos: u.repositories.totalCount,
          followers: u.followers.totalCount,
        };
        contributions = {
          totalContributions: u.contributionsCollection.contributionCalendar.totalContributions,
          totalCommits: u.contributionsCollection.totalCommitContributions,
          totalPRs: u.contributionsCollection.totalPullRequestContributions,
        };
        repos = u.repositories.nodes.map((r) => ({
          name: r.name,
          stars: r.stargazerCount,
          pushedAt: r.pushedAt,
          language: r.primaryLanguage?.name || 'Other',
          langEdges: r.languages?.edges || [],
        }));
      }
    } catch (err) {
      console.warn('GraphQL telemetry fallback to REST:', err.message);
    }
  }

  if (!user) {
    const restUser = await fetchJson(`https://api.github.com/users/${USERNAME}`);
    const restRepos = await fetchJson(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=pushed`);
    const ownRepos = restRepos.filter((r) => !r.fork);
    const langMaps = await Promise.all(
      ownRepos.map(async (r) => {
        try {
          const langs = await fetchJson(r.languages_url);
          return Object.entries(langs).map(([name, size]) => ({ size, node: { name } }));
        } catch {
          return r.language ? [{ size: 1, node: { name: r.language } }] : [];
        }
      }),
    );
    user = {
      publicRepos: restUser.public_repos ?? 0,
      followers: restUser.followers ?? 0,
    };
    repos = ownRepos.map((r, i) => ({
      name: r.name,
      stars: r.stargazers_count ?? 0,
      pushedAt: r.pushed_at,
      language: r.language || 'Other',
      langEdges: langMaps[i],
    }));
  }

  const totalStars = repos.reduce((acc, r) => acc + r.stars, 0);

  // Aggregate language footprint
  const langBytes = new Map();
  for (const repo of repos) {
    for (const edge of repo.langEdges) {
      const name = edge.node?.name;
      if (!name) continue;
      langBytes.set(name, (langBytes.get(name) || 0) + edge.size);
    }
  }
  const totalBytes = [...langBytes.values()].reduce((a, b) => a + b, 0) || 1;
  const topLanguages = [...langBytes.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, bytes]) => ({
      name,
      pct: Math.max(1, Math.round((bytes / totalBytes) * 100)),
      color: LANG_COLORS[name] || '#64748b',
    }));

  const recentRepos = repos
    .filter((r) => r.name.toLowerCase() !== USERNAME.toLowerCase())
    .slice(0, 3);

  return {
    user,
    totalStars,
    contributions,
    topLanguages,
    recentRepos,
    syncedAt: new Date().toISOString().slice(0, 10),
  };
}

function renderTelemetrySvg(data, mode) {
  const t = THEMES[mode];
  const width = 1200;
  const height = 270;

  const statItems = data.contributions
    ? [
        { label: 'YEAR CONTRIBUTIONS', value: String(data.contributions.totalContributions), color: t.accentEmerald },
        { label: 'COMMITS (12M)', value: String(data.contributions.totalCommits), color: t.accentBlue },
        { label: 'PUBLIC REPOS', value: String(data.user.publicRepos), color: t.accentIndigo },
        { label: 'TOTAL STARS', value: String(data.totalStars), color: t.accentAmber },
      ]
    : [
        { label: 'PUBLIC REPOS', value: String(data.user.publicRepos), color: t.accentBlue },
        { label: 'TOTAL STARS', value: String(data.totalStars), color: t.accentAmber },
        { label: 'FOLLOWERS', value: String(data.user.followers), color: t.accentEmerald },
        { label: 'PRIMARY FOCUS', value: 'TS / Vue', color: t.accentIndigo },
      ];

  const statCards = statItems
    .map((item, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 28 + col * 186;
      const y = 78 + row * 82;
      return `
      <g transform="translate(${x}, ${y})">
        <rect width="174" height="70" rx="12" fill="${t.cardInset}" stroke="${t.border}" stroke-width="1" />
        <text x="14" y="24" font-family="${FONT_MONO}" font-size="10" font-weight="600" fill="${t.textMuted}">${escapeXml(item.label)}</text>
        <text x="14" y="54" font-family="${FONT_SANS}" font-size="24" font-weight="800" fill="${item.color}">${escapeXml(item.value)}</text>
      </g>`;
    })
    .join('');

  // Stacked language bar (width 340)
  const barWidth = 340;
  let barX = 0;
  const barSegments = data.topLanguages
    .map((lang, idx) => {
      const segW = idx === data.topLanguages.length - 1
        ? Math.max(barWidth - barX, 8)
        : Math.max(Math.round((lang.pct / 100) * barWidth), 8);
      const rect = `<rect x="${barX}" y="0" width="${segW}" height="10" fill="${lang.color}" />`;
      barX += segW;
      return rect;
    })
    .join('');

  const langLegend = data.topLanguages
    .map((lang, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 446 + col * 172;
      const y = 122 + row * 28;
      return `
      <g transform="translate(${x}, ${y})">
        <circle cx="6" cy="-4" r="4.5" fill="${lang.color}" />
        <text x="18" y="0" font-family="${FONT_MONO}" font-size="11.5" font-weight="600" fill="${t.textPrimary}">${escapeXml(lang.name)}</text>
        <text x="148" y="0" text-anchor="end" font-family="${FONT_MONO}" font-size="11" fill="${t.textSecondary}">${lang.pct}%</text>
      </g>`;
    })
    .join('');

  const recentCards = data.recentRepos
    .map((repo, idx) => {
      const y = 78 + idx * 56;
      const langColor = LANG_COLORS[repo.language] || t.accentBlue;
      const displayName = repo.name.length > 32 ? `${repo.name.slice(0, 31)}…` : repo.name;
      return `
      <g transform="translate(838, ${y})">
        <rect width="334" height="46" rx="10" fill="${t.cardInset}" stroke="${t.border}" stroke-width="1" />
        <circle cx="18" cy="23" r="4.5" fill="${langColor}" />
        <text x="32" y="21" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="${t.textPrimary}">${escapeXml(displayName)}</text>
        <text x="32" y="36" font-family="${FONT_SANS}" font-size="10.5" fill="${t.textSecondary}">${escapeXml(repo.language)} · Updated ${escapeXml((repo.pushedAt || '').slice(0, 10))}</text>
        <text x="320" y="27" text-anchor="end" font-family="${FONT_MONO}" font-size="11" fill="${t.accentAmber}">★ ${repo.stars}</text>
      </g>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Automated GitHub Telemetry">
  <defs>
    <clipPath id="langBarClip-${mode}">
      <rect x="0" y="0" width="${barWidth}" height="10" rx="5" />
    </clipPath>
  </defs>
  <style>
    @keyframes blinkLive {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.35; }
    }
    .live-dot { animation: blinkLive 2s ease-in-out infinite; }
  </style>

  <!-- Card 1: GitHub Activity Pulse -->
  <rect x="0" y="0" width="404" height="270" rx="20" fill="${t.cardBg}" />
  <rect x="0.75" y="0.75" width="402.5" height="268.5" rx="19.5" fill="none" stroke="${t.border}" stroke-width="1.5" />
  <circle class="live-dot" cx="34" cy="34" r="4" fill="${t.accentEmerald}" />
  <text x="46" y="38" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="${t.accentEmerald}">GITHUB TELEMETRY</text>
  <text x="28" y="61" font-family="${FONT_SANS}" font-size="18" font-weight="800" fill="${t.textPrimary}">Live Repository Pulse</text>
  <text x="376" y="38" text-anchor="end" font-family="${FONT_MONO}" font-size="10" fill="${t.textMuted}">${escapeXml(data.syncedAt)}</text>
  ${statCards}

  <!-- Card 2: Language Footprint -->
  <rect x="420" y="0" width="380" height="270" rx="20" fill="${t.cardBg}" />
  <rect x="420.75" y="0.75" width="378.5" height="268.5" rx="19.5" fill="none" stroke="${t.border}" stroke-width="1.5" />
  <text x="446" y="38" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="${t.accentBlue}">LANGUAGE MIX</text>
  <text x="446" y="61" font-family="${FONT_SANS}" font-size="18" font-weight="800" fill="${t.textPrimary}">Code Footprint (Public)</text>
  <g transform="translate(446, 86)" clip-path="url(#langBarClip-${mode})">
    <rect width="${barWidth}" height="10" rx="5" fill="${t.cardInset}" />
    ${barSegments}
  </g>
  ${langLegend}
  <text x="446" y="242" font-family="${FONT_MONO}" font-size="10.5" fill="${t.textMuted}">Auto-synced daily via GitHub Actions</text>

  <!-- Card 3: Active Public Repositories -->
  <rect x="816" y="0" width="384" height="270" rx="20" fill="${t.cardBg}" />
  <rect x="816.75" y="0.75" width="382.5" height="268.5" rx="19.5" fill="none" stroke="${t.border}" stroke-width="1.5" />
  <text x="838" y="38" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="${t.accentIndigo}">RECENT ACTIVITY</text>
  <text x="838" y="61" font-family="${FONT_SANS}" font-size="18" font-weight="800" fill="${t.textPrimary}">Latest Public Builds</text>
  ${recentCards}
</svg>`;
}

async function main() {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  const data = await fetchTelemetryData();
  for (const mode of ['dark', 'light']) {
    fs.writeFileSync(path.join(ASSETS_DIR, `telemetry-${mode}.svg`), renderTelemetrySvg(data, mode), 'utf8');
  }
  console.log(`Generated telemetry SVGs for ${USERNAME} (${data.user.publicRepos} public repos, synced ${data.syncedAt}).`);
}

main().catch((err) => {
  console.error('Failed to generate telemetry SVGs:', err);
  process.exit(1);
});
